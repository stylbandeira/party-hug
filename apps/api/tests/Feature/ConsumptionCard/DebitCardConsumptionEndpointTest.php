<?php

namespace Tests\Feature\ConsumptionCard;

use App\Enums\CardTransactionType;
use App\Models\ConsumptionCard;
use App\Models\Event;
use App\Models\EventProduct;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DebitCardConsumptionEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_prepaid_consumption_debits_available_balance_and_creates_audit_records(): void
    {
        $admin = User::factory()->admin()->create();
        $event = Event::factory()->create();
        $card = ConsumptionCard::factory()->for($event)->create([
            'credit_balance' => '90.00', 'amount_consumed' => '0.00', 'amount_due' => '0.00',
        ]);
        $product = EventProduct::factory()->for($event)->create(['price' => '25.00']);
        Sanctum::actingAs($admin);

        $this->postJson("/api/cards/{$card->id}/transactions", [
            'items' => [['event_product_id' => $product->id, 'quantity' => 2]],
        ])
            ->assertCreated()
            ->assertJsonPath('data.transaction.total_amount', '50.00')
            ->assertJsonPath('data.transaction.items.0.quantity', 2)
            ->assertJsonPath('data.card.credit_balance', '40.00')
            ->assertJsonPath('data.card.amount_consumed', '50.00')
            ->assertJsonPath('data.card.amount_due', '0.00');

        $this->assertDatabaseHas('card_transactions', [
            'consumption_card_id' => $card->id,
            'type' => CardTransactionType::Consumption->value,
            'amount' => '50.00',
            'created_by' => $admin->id,
        ]);
        $this->assertDatabaseCount('consumption_transactions', 1);
        $this->assertDatabaseCount('consumption_transaction_items', 1);
    }

    public function test_prepaid_consumption_is_denied_without_enough_balance_and_rolls_back(): void
    {
        $event = Event::factory()->create();
        $card = ConsumptionCard::factory()->for($event)->create(['credit_balance' => '40.00']);
        $product = EventProduct::factory()->for($event)->create(['price' => '50.00']);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson("/api/cards/{$card->id}/transactions", [
            'items' => [['event_product_id' => $product->id, 'quantity' => 1]],
        ])->assertUnprocessable()->assertJsonValidationErrors('card');

        $this->assertSame('40.00', $card->fresh()->credit_balance);
        $this->assertDatabaseCount('consumption_transactions', 0);
        $this->assertDatabaseCount('card_transactions', 0);
    }

    public function test_postpaid_consumption_uses_balance_and_records_the_remainder_as_due(): void
    {
        $event = Event::factory()->postpaid()->create();
        $card = ConsumptionCard::factory()->for($event)->create([
            'credit_balance' => '40.00', 'amount_consumed' => '0.00', 'amount_due' => '10.00',
        ]);
        $product = EventProduct::factory()->for($event)->create(['price' => '50.00']);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson("/api/cards/{$card->id}/transactions", [
            'items' => [['event_product_id' => $product->id, 'quantity' => 2]],
        ])
            ->assertCreated()
            ->assertJsonPath('data.card.credit_balance', '0.00')
            ->assertJsonPath('data.card.amount_consumed', '100.00')
            ->assertJsonPath('data.card.amount_due', '70.00');
    }

    public function test_consumption_rejects_products_from_other_events_or_unavailable_products(): void
    {
        $event = Event::factory()->create();
        $card = ConsumptionCard::factory()->for($event)->create();
        $otherProduct = EventProduct::factory()->create();
        $unavailableProduct = EventProduct::factory()->for($event)->unavailable()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        foreach ([$otherProduct, $unavailableProduct] as $product) {
            $this->postJson("/api/cards/{$card->id}/transactions", [
                'items' => [['event_product_id' => $product->id, 'quantity' => 1]],
            ])->assertUnprocessable()->assertJsonValidationErrors('items.0.event_product_id');
        }
    }

    public function test_consumption_requires_valid_items_an_admin_and_an_existing_card(): void
    {
        $card = ConsumptionCard::factory()->create();

        $this->postJson("/api/cards/{$card->id}/transactions", ['items' => []])->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->postJson("/api/cards/{$card->id}/transactions", ['items' => []])->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->postJson("/api/cards/{$card->id}/transactions", ['items' => []])
            ->assertUnprocessable()->assertJsonValidationErrors('items');
        $this->postJson('/api/cards/999999/transactions', [
            'items' => [['event_product_id' => 999999, 'quantity' => 1]],
        ])->assertNotFound();
    }
}
