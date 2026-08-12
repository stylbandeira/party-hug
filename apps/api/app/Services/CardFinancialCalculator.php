<?php

namespace App\Services;

use App\DTOs\ConsumptionCard\CardFinancialState;
use App\Enums\CardAdjustmentDirection;
use App\Enums\EventPaymentMode;
use App\Exceptions\CardFinancialLimitExceeded;
use App\Exceptions\InsufficientCardBalance;
use App\Models\ConsumptionCard;
use Brick\Math\BigDecimal;
use InvalidArgumentException;

final class CardFinancialCalculator
{
    private const MAX_AMOUNT = '9999999999.99';

    public function afterCredit(ConsumptionCard $card, string $credit): CardFinancialState
    {
        $balance = $this->amount($card, 'credit_balance')->plus($credit)->toScale(2);
        $this->ensureWithinLimit($balance);

        return new CardFinancialState(
            availableBalance: (string) $balance,
            amountConsumed: (string) $this->amount($card, 'amount_consumed')->toScale(2),
            amountDue: (string) $this->amount($card, 'amount_due')->toScale(2),
        );
    }

    public function afterConsumption(ConsumptionCard $card, EventPaymentMode $paymentMode, string $purchase): CardFinancialState
    {
        $total = BigDecimal::of($purchase)->toScale(2);
        $balance = $this->amount($card, 'credit_balance');

        if ($paymentMode === EventPaymentMode::Prepaid && $balance->isLessThan($total)) {
            throw new InsufficientCardBalance('Saldo insuficiente para realizar a compra.');
        }

        $amountFromBalance = $balance->isGreaterThan($total) ? $total : $balance;
        $newConsumed = $this->amount($card, 'amount_consumed')->plus($total)->toScale(2);
        $newDue = $this->amount($card, 'amount_due')->plus($total->minus($amountFromBalance))->toScale(2);
        $this->ensureWithinLimit($newConsumed, $newDue);

        return new CardFinancialState(
            availableBalance: (string) $balance->minus($amountFromBalance)->toScale(2),
            amountConsumed: (string) $newConsumed,
            amountDue: (string) $newDue,
        );
    }

    public function afterRefund(ConsumptionCard $card, string $refund): CardFinancialState
    {
        $amount = BigDecimal::of($refund)->toScale(2);
        $consumed = $this->amount($card, 'amount_consumed');
        if ($amount->isNegativeOrZero() || $amount->isGreaterThan($consumed)) {
            throw new InvalidArgumentException('O estorno deve ser positivo e não pode superar o total consumido.');
        }

        $due = $this->amount($card, 'amount_due');
        $refundedFromDue = $due->isGreaterThan($amount) ? $amount : $due;
        $balance = $this->amount($card, 'credit_balance')->plus($amount->minus($refundedFromDue))->toScale(2);
        $this->ensureWithinLimit($balance);

        return new CardFinancialState(
            availableBalance: (string) $balance,
            amountConsumed: (string) $consumed->minus($amount)->toScale(2),
            amountDue: (string) $due->minus($refundedFromDue)->toScale(2),
        );
    }

    public function afterAdjustment(
        ConsumptionCard $card,
        EventPaymentMode $paymentMode,
        CardAdjustmentDirection $direction,
        string $adjustment,
    ): CardFinancialState {
        $amount = BigDecimal::of($adjustment)->toScale(2);
        if ($amount->isNegativeOrZero()) {
            throw new InvalidArgumentException('O valor do ajuste deve ser positivo.');
        }

        if ($direction === CardAdjustmentDirection::Credit) {
            $balance = $this->amount($card, 'credit_balance')->plus($amount)->toScale(2);
            $this->ensureWithinLimit($balance);

            return new CardFinancialState(
                availableBalance: (string) $balance,
                amountConsumed: (string) $this->amount($card, 'amount_consumed')->toScale(2),
                amountDue: (string) $this->amount($card, 'amount_due')->toScale(2),
            );
        }

        $balance = $this->amount($card, 'credit_balance');
        if ($paymentMode === EventPaymentMode::Prepaid && $balance->isLessThan($amount)) {
            throw new InsufficientCardBalance('Saldo insuficiente para realizar o ajuste.');
        }

        $amountFromBalance = $balance->isGreaterThan($amount) ? $amount : $balance;
        $due = $this->amount($card, 'amount_due')->plus($amount->minus($amountFromBalance))->toScale(2);
        $this->ensureWithinLimit($due);

        return new CardFinancialState(
            availableBalance: (string) $balance->minus($amountFromBalance)->toScale(2),
            amountConsumed: (string) $this->amount($card, 'amount_consumed')->toScale(2),
            amountDue: (string) $due,
        );
    }

    private function amount(ConsumptionCard $card, string $attribute): BigDecimal
    {
        return BigDecimal::of((string) $card->getAttribute($attribute));
    }

    private function ensureWithinLimit(BigDecimal ...$amounts): void
    {
        foreach ($amounts as $amount) {
            if ($amount->isGreaterThan(self::MAX_AMOUNT)) {
                throw new CardFinancialLimitExceeded('O valor excede o limite financeiro permitido para o cartão.');
            }
        }
    }
}
