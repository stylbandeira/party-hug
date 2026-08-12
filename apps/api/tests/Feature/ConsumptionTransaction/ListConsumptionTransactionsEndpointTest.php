<?php

namespace Tests\Feature\ConsumptionTransaction;

use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\ConsumptionTransactionItem;
use App\Models\EventProduct;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ListConsumptionTransactionsEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_receives_paginated_transactions_with_products_in_recent_order(): void
    {
        $card = ConsumptionCard::factory()->create();
        $eventProduct = EventProduct::factory()->for($card->event)->create();
        $older = ConsumptionTransaction::factory()->for($card, 'card')->create([
            'total_amount' => '10.00',
            'occurred_at' => '2026-08-12 18:00:00',
        ]);
        $newer = ConsumptionTransaction::factory()->for($card, 'card')->create([
            'total_amount' => '25.00',
            'occurred_at' => '2026-08-12 20:00:00',
        ]);
        ConsumptionTransactionItem::factory()->for($older, 'transaction')->for($eventProduct)->create([
            'quantity' => 1, 'unit_price' => '10.00', 'total_amount' => '10.00',
        ]);
        ConsumptionTransactionItem::factory()->for($newer, 'transaction')->for($eventProduct)->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/cards/{$card->id}/transactions?per_page=1")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data.0.id', $newer->id)
            ->assertJsonPath('data.0.total_amount', '25.00')
            ->assertJsonPath('data.0.items.0.product.id', $eventProduct->product_id)
            ->assertJsonPath('data.0.items.0.quantity', 2)
            ->assertJsonPath('data.0.items.0.unit_price', '12.50');
    }

    public function test_card_holder_can_view_own_history_but_not_another_clients_history(): void
    {
        $card = ConsumptionCard::factory()->create();
        $otherCard = ConsumptionCard::factory()->create();
        $holder = User::query()->findOrFail($card->user_id);
        Sanctum::actingAs($holder);

        $this->getJson("/api/cards/{$card->id}/transactions")->assertOk();
        $this->getJson("/api/cards/{$otherCard->id}/transactions")->assertForbidden();
    }

    public function test_history_requires_authentication_supported_profile_and_existing_card(): void
    {
        $card = ConsumptionCard::factory()->create();

        $this->getJson("/api/cards/{$card->id}/transactions")->assertUnauthorized();

        Sanctum::actingAs(User::factory()->company()->create());
        $this->getJson("/api/cards/{$card->id}/transactions")->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson('/api/cards/999999/transactions')->assertNotFound();
    }

    public function test_history_validates_pagination(): void
    {
        $card = ConsumptionCard::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/cards/{$card->id}/transactions?page=0&per_page=101")
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['page', 'per_page']);
    }
}
