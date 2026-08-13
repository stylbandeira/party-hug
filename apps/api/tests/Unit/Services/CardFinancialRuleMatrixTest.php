<?php

namespace Tests\Unit\Services;

use App\Enums\CardAdjustmentDirection;
use App\Enums\EventPaymentMode;
use App\Exceptions\InsufficientCardBalance;
use App\Models\ConsumptionCard;
use App\Services\CardFinancialCalculator;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class CardFinancialRuleMatrixTest extends TestCase
{
    private CardFinancialCalculator $calculator;

    protected function setUp(): void
    {
        parent::setUp();

        $this->calculator = new CardFinancialCalculator;
    }

    public function test_credit_uses_exact_decimal_arithmetic_without_changing_consumption_or_pending_amount(): void
    {
        $state = $this->calculator->afterCredit(
            $this->card(balance: '0.10', consumed: '50.00', due: '10.00'),
            '0.20',
        );

        $this->assertSame('0.30', $state->availableBalance);
        $this->assertSame('50.00', $state->amountConsumed);
        $this->assertSame('10.00', $state->amountDue);
    }

    public function test_multiple_postpaid_debits_accumulate_consumption_and_pending_amount(): void
    {
        $firstDebit = $this->calculator->afterConsumption(
            $this->card(balance: '90.00'),
            EventPaymentMode::Postpaid,
            '100.00',
        );
        $secondDebit = $this->calculator->afterConsumption(
            $this->card(
                balance: $firstDebit->availableBalance,
                consumed: $firstDebit->amountConsumed,
                due: $firstDebit->amountDue,
            ),
            EventPaymentMode::Postpaid,
            '90.00',
        );

        $this->assertSame('0.00', $secondDebit->availableBalance);
        $this->assertSame('190.00', $secondDebit->amountConsumed);
        $this->assertSame('100.00', $secondDebit->amountDue);
    }

    public function test_refund_first_clears_pending_amount_and_then_restores_balance(): void
    {
        $state = $this->calculator->afterRefund(
            $this->card(balance: '0.00', consumed: '190.00', due: '100.00'),
            '120.00',
        );

        $this->assertSame('20.00', $state->availableBalance);
        $this->assertSame('70.00', $state->amountConsumed);
        $this->assertSame('0.00', $state->amountDue);
    }

    /** @return iterable<string, array{string}> */
    public static function invalidRefundAmounts(): iterable
    {
        yield 'zero' => ['0.00'];
        yield 'negative' => ['-0.01'];
        yield 'greater than consumed' => ['50.01'];
    }

    #[DataProvider('invalidRefundAmounts')]
    public function test_refund_must_be_positive_and_cannot_exceed_consumption(string $refund): void
    {
        $this->expectException(InvalidArgumentException::class);

        $this->calculator->afterRefund(
            $this->card(balance: '40.00', consumed: '50.00'),
            $refund,
        );
    }

    public function test_full_refund_restores_prepaid_balance_and_clears_consumption(): void
    {
        $state = $this->calculator->afterRefund(
            $this->card(balance: '40.00', consumed: '50.00'),
            '50.00',
        );

        $this->assertSame('90.00', $state->availableBalance);
        $this->assertSame('0.00', $state->amountConsumed);
        $this->assertSame('0.00', $state->amountDue);
    }

    public function test_prepaid_debit_adjustment_cannot_create_pending_amount(): void
    {
        $this->expectException(InsufficientCardBalance::class);

        $this->calculator->afterAdjustment(
            $this->card(balance: '10.00'),
            EventPaymentMode::Prepaid,
            CardAdjustmentDirection::Debit,
            '10.01',
        );
    }

    public function test_postpaid_debit_adjustment_consumes_balance_and_creates_only_the_remainder_as_pending(): void
    {
        $state = $this->calculator->afterAdjustment(
            $this->card(balance: '10.00', consumed: '50.00', due: '5.00'),
            EventPaymentMode::Postpaid,
            CardAdjustmentDirection::Debit,
            '25.00',
        );

        $this->assertSame('0.00', $state->availableBalance);
        $this->assertSame('50.00', $state->amountConsumed);
        $this->assertSame('20.00', $state->amountDue);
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
