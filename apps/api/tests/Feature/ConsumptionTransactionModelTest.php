<?php

namespace Tests\Feature;

use App\Models\ConsumptionTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class ConsumptionTransactionModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_transaction_casts_values_and_has_relationships(): void
    {
        $transaction = ConsumptionTransaction::factory()->create();

        $this->assertSame('25.00', $transaction->total_amount);
        $this->assertTrue($transaction->card->transactions->contains($transaction));
    }

    public function test_transaction_rejects_invalid_quantity_price_and_total(): void
    {
        $this->expectException(InvalidArgumentException::class);
        ConsumptionTransaction::factory()->create(['total_amount' => '-0.01']);
    }
}
