<?php

namespace Tests\Feature\ConsumptionCard;

use App\Enums\CardTransactionType;
use App\Models\CardTransaction;
use App\Models\ConsumptionCard;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ShowConsumptionCardEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_card_holder_event_finances_and_movements(): void
    {
        $card = ConsumptionCard::factory()->create([
            'credit_balance' => '40.00',
            'amount_consumed' => '50.00',
            'amount_due' => '0.00',
        ]);
        CardTransaction::factory()->for($card, 'card')->create([
            'type' => CardTransactionType::Credit,
            'amount' => '90.00',
            'description' => 'Crédito inicial',
            'occurred_at' => '2026-09-20 18:00:00',
        ]);
        CardTransaction::factory()->for($card, 'card')->create([
            'type' => CardTransactionType::Consumption,
            'amount' => '50.00',
            'description' => 'Consumo no bar',
            'occurred_at' => '2026-09-20 20:00:00',
        ]);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/cards/{$card->id}")
            ->assertOk()
            ->assertJsonPath('data.holder.id', $card->user_id)
            ->assertJsonPath('data.event.id', $card->event_id)
            ->assertJsonPath('data.credit_balance', '40.00')
            ->assertJsonPath('data.amount_consumed', '50.00')
            ->assertJsonPath('data.amount_due', '0.00')
            ->assertJsonPath('data.movements.0.description', 'Consumo no bar')
            ->assertJsonPath('data.movements.1.description', 'Crédito inicial');
    }

    public function test_detail_returns_empty_movement_history_when_card_has_no_movements(): void
    {
        $card = ConsumptionCard::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/cards/{$card->id}")
            ->assertOk()
            ->assertJsonCount(0, 'data.movements');
    }

    public function test_detail_requires_admin_and_an_existing_card(): void
    {
        $card = ConsumptionCard::factory()->create();

        $this->getJson("/api/cards/{$card->id}")->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson("/api/cards/{$card->id}")->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson('/api/cards/999999')->assertNotFound();
    }
}
