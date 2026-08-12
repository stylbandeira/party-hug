<?php

namespace App\Services;

use App\DTOs\ConsumptionCard\CardFinancialState;
use App\Enums\EventPaymentMode;
use App\Exceptions\CardFinancialLimitExceeded;
use App\Exceptions\InsufficientCardBalance;
use App\Models\ConsumptionCard;
use Brick\Math\BigDecimal;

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
