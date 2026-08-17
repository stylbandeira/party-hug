<?php

namespace App\Actions\Checkout;

use App\Enums\CardTransactionType;
use App\Enums\CheckoutSessionStatus;
use App\Enums\ConsumptionCardStatus;
use App\Enums\EventPaymentMode;
use App\Enums\SellerOrderStatus;
use App\Exceptions\CardFinancialLimitExceeded;
use App\Exceptions\InsufficientCardBalance;
use App\Models\CheckoutSession;
use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\SellerOrder;
use App\Models\SellerOrderItem;
use App\Models\User;
use App\Services\CardFinancialCalculator;
use Brick\Math\BigDecimal;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class AuthorizeCheckoutSessionAction
{
    public function __construct(private readonly CardFinancialCalculator $calculator) {}

    public function execute(string $token, ConsumptionCard $card, User $client): ConsumptionTransaction
    {
        try {
            return DB::transaction(function () use ($token, $card, $client): ConsumptionTransaction {
                $session = CheckoutSession::query()
                    ->with('order.items')
                    ->where('token_hash', hash('sha256', $token))
                    ->lockForUpdate()
                    ->firstOrFail();

                if ($session->getAttribute('status') === CheckoutSessionStatus::Completed) {
                    throw ValidationException::withMessages(['checkout' => ['Esta sessão já foi utilizada.']]);
                }

                $sessionExpiresAt = $session->getAttribute('expires_at');
                if (! $sessionExpiresAt instanceof CarbonInterface) {
                    throw new \LogicException('A expiração da sessão não está disponível.');
                }
                if ($session->getAttribute('status') !== CheckoutSessionStatus::Pending || $sessionExpiresAt->isPast()) {
                    throw ValidationException::withMessages(['checkout' => ['A sessão de checkout expirou ou foi cancelada.']]);
                }

                /** @var SellerOrder $order */
                $order = SellerOrder::query()->with('items')->lockForUpdate()->findOrFail($session->getAttribute('seller_order_id'));
                $orderExpiresAt = $order->getAttribute('expires_at');
                if (! $orderExpiresAt instanceof CarbonInterface) {
                    throw new \LogicException('A expiração do pedido não está disponível.');
                }
                if ($order->getAttribute('status') !== SellerOrderStatus::PendingPayment || $orderExpiresAt->isPast()) {
                    throw ValidationException::withMessages(['checkout' => ['O pedido não está mais disponível para pagamento.']]);
                }

                $recalculatedTotal = $order->items->reduce(
                    fn (BigDecimal $sum, SellerOrderItem $item): BigDecimal => $sum->plus(
                        BigDecimal::of((string) $item->getAttribute('unit_price'))->multipliedBy((int) $item->getAttribute('quantity')),
                    ),
                    BigDecimal::zero(),
                )->toScale(2);
                if (! $recalculatedTotal->isEqualTo(BigDecimal::of((string) $order->getAttribute('total_amount'))->toScale(2))) {
                    throw ValidationException::withMessages(['checkout' => ['O total do pedido não pôde ser validado.']]);
                }

                /** @var ConsumptionCard $lockedCard */
                $lockedCard = ConsumptionCard::query()->with('event')->lockForUpdate()->findOrFail($card->getKey());
                if ((int) $lockedCard->getAttribute('user_id') !== (int) $client->getKey()
                    || (int) $lockedCard->getAttribute('event_id') !== (int) $order->getAttribute('event_id')
                    || $lockedCard->getAttribute('status') !== ConsumptionCardStatus::Active) {
                    throw ValidationException::withMessages(['card_id' => ['O cartão não pode pagar este pedido.']]);
                }

                $paymentMode = $lockedCard->event->getAttribute('payment_mode');
                if (! $paymentMode instanceof EventPaymentMode) {
                    throw new \LogicException('O modo de pagamento do evento não está disponível.');
                }

                try {
                    $financialState = $this->calculator->afterConsumption($lockedCard, $paymentMode, (string) $order->getAttribute('total_amount'));
                } catch (InsufficientCardBalance) {
                    throw ValidationException::withMessages(['card_id' => ['Saldo insuficiente para realizar a compra.']]);
                } catch (CardFinancialLimitExceeded) {
                    throw ValidationException::withMessages(['checkout' => ['A compra excede o limite financeiro permitido.']]);
                }

                $balanceBefore = BigDecimal::of((string) $lockedCard->getAttribute('credit_balance'))->toScale(2);
                $balanceUsed = $balanceBefore->isGreaterThan($recalculatedTotal) ? $recalculatedTotal : $balanceBefore;
                $excessAmount = $recalculatedTotal->minus($balanceUsed)->toScale(2);

                $lockedCard->update([
                    'credit_balance' => $financialState->availableBalance,
                    'amount_consumed' => $financialState->amountConsumed,
                    'amount_due' => $financialState->amountDue,
                ]);

                $transaction = $lockedCard->transactions()->create([
                    'public_id' => (string) Str::uuid(),
                    'client_id' => $client->getKey(),
                    'seller_order_id' => $order->getKey(),
                    'seller_id' => $order->getAttribute('seller_id'),
                    'event_id' => $order->getAttribute('event_id'),
                    'company_id' => $order->getAttribute('company_id'),
                    'total_amount' => $order->getAttribute('total_amount'),
                    'balance_used' => (string) $balanceUsed->toScale(2),
                    'excess_amount' => (string) $excessAmount,
                    'initial_status' => 'pending',
                    'final_status' => 'approved',
                    'occurred_at' => now(),
                ]);
                $transaction->items()->createMany($order->items->map(fn (SellerOrderItem $item): array => [
                    'event_product_id' => $item->getAttribute('event_product_id'),
                    'quantity' => $item->getAttribute('quantity'),
                    'unit_price' => $item->getAttribute('unit_price'),
                    'total_amount' => $item->getAttribute('total_amount'),
                ])->all());
                $lockedCard->ledgerTransactions()->create([
                    'type' => CardTransactionType::Consumption,
                    'amount' => $order->getAttribute('total_amount'),
                    'description' => 'Pagamento de pedido via checkout',
                    'occurred_at' => $transaction->getAttribute('occurred_at'),
                    'reference_type' => ConsumptionTransaction::class,
                    'reference_id' => $transaction->getKey(),
                    'created_by' => $client->getKey(),
                ]);

                $order->update(['status' => SellerOrderStatus::Paid]);
                $session->update([
                    'status' => CheckoutSessionStatus::Completed,
                    'used_at' => now(),
                    'consumption_transaction_id' => $transaction->getKey(),
                ]);

                return $transaction->load(['items.eventProduct.product', 'card']);
            });
        } catch (ValidationException $exception) {
            $reason = collect($exception->errors())->flatten()->first();
            CheckoutSession::query()
                ->where('token_hash', hash('sha256', $token))
                ->where('status', CheckoutSessionStatus::Pending->value)
                ->update(['last_failure_reason' => is_string($reason) ? $reason : 'Pagamento recusado.', 'failed_at' => now()]);
            throw $exception;
        }
    }
}
