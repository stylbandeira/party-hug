<?php

namespace Tests\Feature\Event;

use App\Enums\CardTransactionType;
use App\Models\CardTransaction;
use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ListEventCardReportEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_receives_card_and_client_financial_values_from_auditable_sources(): void
    {
        $event = Event::factory()->create();
        $client = User::factory()->client()->create(['name' => 'Maria Silva', 'cpf' => '52998224725']);
        $card = ConsumptionCard::factory()->for($event)->for($client)->create([
            'code' => 'CARD-0001',
            'credit_balance' => '40.00',
        ]);
        CardTransaction::factory()->for($card, 'card')->create(['type' => CardTransactionType::Credit, 'amount' => '90.00']);
        CardTransaction::factory()->for($card, 'card')->create(['type' => CardTransactionType::Credit, 'amount' => '10.00']);
        CardTransaction::factory()->for($card, 'card')->create(['type' => CardTransactionType::Payment, 'amount' => '15.00']);
        CardTransaction::factory()->for($card, 'card')->create(['type' => CardTransactionType::Consumption, 'amount' => '999.00']);
        ConsumptionTransaction::factory()->for($card, 'card')->create(['total_amount' => '60.00']);

        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/events/{$event->id}/card-report")
            ->assertOk()
            ->assertExactJson(['data' => [[
                'card' => ['id' => $card->id, 'code' => 'CARD-0001'],
                'client' => ['id' => $client->id, 'name' => 'Maria Silva', 'cpf' => '52998224725'],
                'credit_received' => '100.00',
                'consumed' => '60.00',
                'amount_paid' => '15.00',
                'balance' => '40.00',
            ]]]);
    }

    public function test_report_is_isolated_by_event_and_returns_zero_for_cards_without_transactions(): void
    {
        $event = Event::factory()->create();
        $card = ConsumptionCard::factory()->for($event)->create(['credit_balance' => '0.00']);
        $otherCard = ConsumptionCard::factory()->create();
        CardTransaction::factory()->for($otherCard, 'card')->create(['type' => CardTransactionType::Credit, 'amount' => '999.00']);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/events/{$event->id}/card-report")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.card.id', $card->id)
            ->assertJsonPath('data.0.credit_received', '0.00')
            ->assertJsonPath('data.0.consumed', '0.00')
            ->assertJsonPath('data.0.amount_paid', '0.00')
            ->assertJsonPath('data.0.balance', '0.00');
    }

    public function test_card_report_requires_an_authenticated_admin_and_existing_event(): void
    {
        $event = Event::factory()->create();
        $this->getJson("/api/events/{$event->id}/card-report")->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson("/api/events/{$event->id}/card-report")->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson('/api/events/999999/card-report')->assertNotFound();
    }
}
