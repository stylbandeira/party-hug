<?php

namespace App\Actions\ConsumptionCard;

use App\DTOs\ConsumptionCard\DebitCardConsumptionData;
use App\Enums\CardTransactionType;
use App\Enums\ConsumptionCardStatus;
use App\Enums\EventPaymentMode;
use App\Enums\ProductStatus;
use App\Exceptions\CardFinancialLimitExceeded;
use App\Exceptions\InsufficientCardBalance;
use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\EventProduct;
use App\Models\User;
use App\Services\CardFinancialCalculator;
use Brick\Math\BigDecimal;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class DebitCardConsumptionAction
{
    public function __construct(private readonly CardFinancialCalculator $calculator) {}

    public function execute(ConsumptionCard $card, DebitCardConsumptionData $data, User $operator): ConsumptionTransaction
    {
        return DB::transaction(function () use ($card, $data, $operator): ConsumptionTransaction {
            /** @var ConsumptionCard $lockedCard */
            $lockedCard = ConsumptionCard::query()->with('event')->lockForUpdate()->findOrFail($card->getKey());

            if ($lockedCard->getAttribute('status') !== ConsumptionCardStatus::Active) {
                throw ValidationException::withMessages(['card' => ['O cartão precisa estar ativo para consumir.']]);
            }

            $products = EventProduct::query()
                ->with('product')
                ->whereIn('id', array_map(fn ($item): int => $item->eventProductId, $data->items))
                ->get()
                ->keyBy('id');
            $total = BigDecimal::zero();
            $preparedItems = [];

            foreach ($data->items as $index => $item) {
                $eventProduct = $products->get($item->eventProductId);
                if (! $eventProduct instanceof EventProduct
                    || (int) $eventProduct->event_id !== (int) $lockedCard->event_id
                    || ! $eventProduct->is_available
                    || $eventProduct->product->getAttribute('status') !== ProductStatus::Active) {
                    throw ValidationException::withMessages([
                        "items.{$index}.event_product_id" => ['O produto não está disponível neste evento.'],
                    ]);
                }

                $unitPrice = BigDecimal::of($eventProduct->effectivePrice())->toScale(2);
                $itemTotal = $unitPrice->multipliedBy($item->quantity)->toScale(2);
                $total = $total->plus($itemTotal);
                $preparedItems[] = [
                    'event_product_id' => $eventProduct->getKey(),
                    'quantity' => $item->quantity,
                    'unit_price' => (string) $unitPrice,
                    'total_amount' => (string) $itemTotal,
                ];
            }

            if ($total->isGreaterThan('9999999999.99')) {
                throw ValidationException::withMessages(['items' => ['O total da compra excede o limite permitido.']]);
            }

            $paymentMode = $lockedCard->event->getAttribute('payment_mode');
            if (! $paymentMode instanceof EventPaymentMode) {
                throw new \LogicException('O modo de pagamento do evento não está disponível.');
            }

            try {
                $financialState = $this->calculator->afterConsumption($lockedCard, $paymentMode, (string) $total);
            } catch (InsufficientCardBalance $exception) {
                throw ValidationException::withMessages(['card' => ['Saldo insuficiente para realizar a compra.']]);
            } catch (CardFinancialLimitExceeded $exception) {
                throw ValidationException::withMessages(['items' => ['A compra excede o limite financeiro permitido.']]);
            }

            $lockedCard->setAttribute('credit_balance', $financialState->availableBalance);
            $lockedCard->setAttribute('amount_due', $financialState->amountDue);
            $lockedCard->setAttribute('amount_consumed', $financialState->amountConsumed);
            $lockedCard->save();

            $transaction = $lockedCard->transactions()->create([
                'total_amount' => (string) $total->toScale(2),
                'occurred_at' => now(),
            ]);
            $transaction->items()->createMany($preparedItems);
            $lockedCard->ledgerTransactions()->create([
                'type' => CardTransactionType::Consumption,
                'amount' => (string) $total->toScale(2),
                'description' => 'Consumo',
                'occurred_at' => $transaction->occurred_at,
                'reference_type' => ConsumptionTransaction::class,
                'reference_id' => $transaction->getKey(),
                'created_by' => $operator->getKey(),
            ]);

            return $transaction->load(['items.eventProduct.product', 'card']);
        });
    }
}
