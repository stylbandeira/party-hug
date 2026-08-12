<?php

namespace Tests\Unit\Services;

use App\Enums\CardAdjustmentDirection;
use App\Enums\EventPaymentMode;
use App\Exceptions\InsufficientCardBalance;
use App\Models\ConsumptionCard;
use App\Services\CardFinancialCalculator;
use PHPUnit\Framework\TestCase;

class CardBalanceRulesTest extends TestCase
{
    private CardFinancialCalculator $calculator;

    protected function setUp(): void
    {
        parent::setUp();
        $this->calculator = new CardFinancialCalculator;
    }

    public function test_prepaid_with_sufficient_balance_is_approved(): void
    {
        $state = $this->calculator->afterConsumption($this->card('90.00'), EventPaymentMode::Prepaid, '50.00');

        $this->assertSame('40.00', $state->availableBalance);
        $this->assertSame('50.00', $state->amountConsumed);
        $this->assertSame('0.00', $state->amountDue);
    }

    public function test_prepaid_with_insufficient_balance_is_rejected(): void
    {
        $this->expectException(InsufficientCardBalance::class);

        $this->calculator->afterConsumption($this->card('49.99'), EventPaymentMode::Prepaid, '50.00');
    }

    public function test_consumption_equal_to_credit_leaves_zero_balance_and_zero_due(): void
    {
        $state = $this->calculator->afterConsumption($this->card('90.00'), EventPaymentMode::Prepaid, '90.00');

        $this->assertSame('0.00', $state->availableBalance);
        $this->assertSame('0.00', $state->amountDue);
    }

    public function test_postpaid_allows_consumption_with_zero_balance(): void
    {
        $state = $this->calculator->afterConsumption($this->card('0.00'), EventPaymentMode::Postpaid, '50.00');

        $this->assertSame('0.00', $state->availableBalance);
        $this->assertSame('50.00', $state->amountDue);
    }

    public function test_postpaid_consumption_above_credit_becomes_due(): void
    {
        $state = $this->calculator->afterConsumption($this->card('90.00'), EventPaymentMode::Postpaid, '190.00');

        $this->assertSame('0.00', $state->availableBalance);
        $this->assertSame('190.00', $state->amountConsumed);
        $this->assertSame('100.00', $state->amountDue);
    }

    public function test_refund_reduces_due_before_restoring_available_balance(): void
    {
        $partial = $this->calculator->afterRefund($this->card('0.00', '190.00', '100.00'), '60.00');
        $this->assertSame('0.00', $partial->availableBalance);
        $this->assertSame('130.00', $partial->amountConsumed);
        $this->assertSame('40.00', $partial->amountDue);

        $full = $this->calculator->afterRefund($this->card('0.00', '190.00', '100.00'), '120.00');
        $this->assertSame('20.00', $full->availableBalance);
        $this->assertSame('70.00', $full->amountConsumed);
        $this->assertSame('0.00', $full->amountDue);
    }

    public function test_credit_and_debit_adjustments_follow_the_event_payment_rule(): void
    {
        $credit = $this->calculator->afterAdjustment(
            $this->card('40.00', '50.00'),
            EventPaymentMode::Prepaid,
            CardAdjustmentDirection::Credit,
            '10.00',
        );
        $this->assertSame('50.00', $credit->availableBalance);
        $this->assertSame('50.00', $credit->amountConsumed);

        $debit = $this->calculator->afterAdjustment(
            $this->card('10.00', '50.00'),
            EventPaymentMode::Postpaid,
            CardAdjustmentDirection::Debit,
            '25.00',
        );
        $this->assertSame('0.00', $debit->availableBalance);
        $this->assertSame('15.00', $debit->amountDue);
        $this->assertSame('50.00', $debit->amountConsumed);
    }

    private function card(string $balance, string $consumed = '0.00', string $due = '0.00'): ConsumptionCard
    {
        $card = new ConsumptionCard;
        $card->setRawAttributes([
            'credit_balance' => $balance,
            'amount_consumed' => $consumed,
            'amount_due' => $due,
        ]);

        return $card;
    }
}
