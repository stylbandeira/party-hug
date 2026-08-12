<?php

namespace Tests\Feature;

use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\EventProduct;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class ConsumptionTransactionModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_transaction_casts_values_and_has_relationships(): void
    {
        $transaction = ConsumptionTransaction::factory()->create();

        $this->assertSame(2, $transaction->quantity);
        $this->assertSame('12.50', $transaction->unit_price);
        $this->assertSame('25.00', $transaction->total_amount);
        $this->assertTrue($transaction->card->transactions->contains($transaction));
        $this->assertTrue($transaction->eventProduct->transactions->contains($transaction));
    }

    public function test_transaction_rejects_invalid_quantity_price_and_total(): void
    {
        foreach ([
            ['quantity' => 0],
            ['unit_price' => '-0.01'],
            ['total_amount' => '-0.01'],
            ['quantity' => 2, 'unit_price' => '10.00', 'total_amount' => '19.99'],
        ] as $attributes) {
            try {
                ConsumptionTransaction::factory()->create($attributes);
                $this->fail('An invalid consumption transaction was persisted.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    public function test_card_and_product_must_belong_to_same_event(): void
    {
        $card = ConsumptionCard::factory()->create();
        $eventProduct = EventProduct::factory()->create();

        $this->expectException(InvalidArgumentException::class);
        ConsumptionTransaction::factory()->create([
            'consumption_card_id' => $card->id,
            'event_product_id' => $eventProduct->id,
        ]);
    }
}
