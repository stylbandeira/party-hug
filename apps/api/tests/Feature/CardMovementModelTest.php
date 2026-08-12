<?php

namespace Tests\Feature;

use App\Enums\CardTransactionType;
use App\Models\CardTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use InvalidArgumentException;
use Tests\TestCase;

class CardMovementModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_movement_table_and_model_have_expected_structure_and_casts(): void
    {
        $this->assertTrue(Schema::hasColumns('card_transactions', [
            'id', 'consumption_card_id', 'type', 'amount', 'description',
            'reference_type', 'reference_id', 'metadata', 'created_by',
            'occurred_at', 'created_at', 'updated_at',
        ]));

        $movement = CardTransaction::factory()->create(['amount' => '12.34']);
        $this->assertSame(CardTransactionType::Consumption, $movement->type);
        $this->assertSame('12.34', $movement->amount);
        $this->assertTrue($movement->card->movements->contains($movement));
    }

    public function test_movement_rejects_negative_amount(): void
    {
        $this->expectException(InvalidArgumentException::class);
        CardTransaction::factory()->create(['amount' => '-0.01']);
    }
}
