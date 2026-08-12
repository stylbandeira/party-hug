<?php

namespace Tests\Unit\Services;

use App\Enums\EventPaymentMode;
use App\Exceptions\InsufficientCardBalance;
use App\Models\ConsumptionCard;
use App\Services\CardFinancialCalculator;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class CardFinancialCalculatorTest extends TestCase
{
    /** @return array<string, array{string, string, string}> */
    public static function financialCases(): array
    {
        return [
            'credit 90 consumption 50' => ['50.00', '40.00', '0.00'],
            'credit 90 consumption 90' => ['90.00', '0.00', '0.00'],
            'credit 90 consumption 190' => ['190.00', '0.00', '100.00'],
        ];
    }

    #[DataProvider('financialCases')]
    public function test_postpaid_due_and_available_balance_are_calculated_centrally(
        string $purchase,
        string $expectedBalance,
        string $expectedDue,
    ): void {
        $state = (new CardFinancialCalculator)->afterConsumption(
            $this->card(balance: '90.00'),
            EventPaymentMode::Postpaid,
            $purchase,
        );

        $this->assertSame($expectedBalance, $state->availableBalance);
        $this->assertSame($purchase, $state->amountConsumed);
        $this->assertSame($expectedDue, $state->amountDue);
    }

    public function test_existing_consumption_and_due_are_accumulated(): void
    {
        $state = (new CardFinancialCalculator)->afterConsumption(
            $this->card(balance: '40.00', consumed: '50.00', due: '10.00'),
            EventPaymentMode::Postpaid,
            '100.00',
        );

        $this->assertSame('0.00', $state->availableBalance);
        $this->assertSame('150.00', $state->amountConsumed);
        $this->assertSame('70.00', $state->amountDue);
    }

    public function test_prepaid_purchase_without_balance_is_rejected(): void
    {
        $this->expectException(InsufficientCardBalance::class);

        (new CardFinancialCalculator)->afterConsumption(
            $this->card(balance: '40.00'),
            EventPaymentMode::Prepaid,
            '50.00',
        );
    }

    public function test_credit_calculation_preserves_consumption_and_due(): void
    {
        $state = (new CardFinancialCalculator)->afterCredit(
            $this->card(balance: '40.00', consumed: '50.00', due: '10.00'),
            '25.50',
        );

        $this->assertSame('65.50', $state->availableBalance);
        $this->assertSame('50.00', $state->amountConsumed);
        $this->assertSame('10.00', $state->amountDue);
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
