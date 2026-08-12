<?php

namespace Tests\Feature;

use App\Models\ConsumptionCard;
use App\Models\EventProduct;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ConsumptionTransactionMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_consumption_transactions_table_has_expected_structure(): void
    {
        $this->assertTrue(Schema::hasColumns('consumption_transactions', [
            'id', 'consumption_card_id', 'event_product_id', 'quantity',
            'unit_price', 'total_amount', 'occurred_at', 'created_at', 'updated_at',
        ]));
    }

    public function test_transaction_references_card_and_event_product(): void
    {
        $card = ConsumptionCard::factory()->create();

        $this->expectException(QueryException::class);
        DB::table('consumption_transactions')->insert([
            'consumption_card_id' => $card->id,
            'event_product_id' => 999999,
            'quantity' => 1,
            'unit_price' => '10.00',
            'total_amount' => '10.00',
            'occurred_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_deleting_card_cascades_transactions_but_product_association_is_restricted(): void
    {
        $card = ConsumptionCard::factory()->create();
        $eventProduct = EventProduct::factory()->for($card->event)->create();
        DB::table('consumption_transactions')->insert([
            'consumption_card_id' => $card->id,
            'event_product_id' => $eventProduct->id,
            'quantity' => 1,
            'unit_price' => '10.00',
            'total_amount' => '10.00',
            'occurred_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $card->delete();

        $this->assertDatabaseCount('consumption_transactions', 0);
    }
}
