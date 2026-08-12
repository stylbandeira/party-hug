<?php

namespace Tests\Feature;

use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\ConsumptionTransactionItem;
use App\Models\EventProduct;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use InvalidArgumentException;
use Tests\TestCase;

class ConsumptionTransactionItemTest extends TestCase
{
    use RefreshDatabase;

    public function test_items_table_and_relationships_have_expected_structure(): void
    {
        $this->assertTrue(Schema::hasColumns('consumption_transaction_items', [
            'id', 'consumption_transaction_id', 'event_product_id', 'quantity',
            'unit_price', 'total_amount', 'created_at', 'updated_at',
        ]));

        $item = ConsumptionTransactionItem::factory()->create();
        $this->assertSame(2, $item->quantity);
        $this->assertSame('12.50', $item->unit_price);
        $this->assertSame('25.00', $item->total_amount);
        $this->assertTrue($item->transaction->items->contains($item));
        $this->assertTrue($item->eventProduct->transactionItems->contains($item));
    }

    public function test_item_rejects_invalid_quantity_prices_and_total(): void
    {
        foreach ([
            ['quantity' => 0],
            ['unit_price' => '-0.01'],
            ['total_amount' => '-0.01'],
            ['quantity' => 2, 'unit_price' => '10.00', 'total_amount' => '19.99'],
        ] as $attributes) {
            try {
                ConsumptionTransactionItem::factory()->create($attributes);
                $this->fail('An invalid transaction item was persisted.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    public function test_item_product_and_transaction_card_must_belong_to_same_event(): void
    {
        $card = ConsumptionCard::factory()->create();
        $transaction = ConsumptionTransaction::factory()->for($card, 'card')->create();
        $eventProduct = EventProduct::factory()->create();

        $this->expectException(InvalidArgumentException::class);
        ConsumptionTransactionItem::factory()->create([
            'consumption_transaction_id' => $transaction->id,
            'event_product_id' => $eventProduct->id,
        ]);
    }
}
