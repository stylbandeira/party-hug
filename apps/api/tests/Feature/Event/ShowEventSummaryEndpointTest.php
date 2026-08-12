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

class ShowEventSummaryEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_receives_the_event_financial_and_card_summary(): void
    {
        $event = Event::factory()->create();
        $activeCard = ConsumptionCard::factory()->for($event)->create(['amount_due' => '35.50']);
        $secondActiveCard = ConsumptionCard::factory()->for($event)->create(['amount_due' => '4.50']);
        ConsumptionCard::factory()->for($event)->blocked()->create(['amount_due' => '10.00']);
        $otherEventCard = ConsumptionCard::factory()->create(['amount_due' => '999.00']);

        CardTransaction::factory()->for($activeCard, 'card')->create(['type' => CardTransactionType::Credit, 'amount' => '90.00']);
        CardTransaction::factory()->for($secondActiveCard, 'card')->create(['type' => CardTransactionType::Credit, 'amount' => '10.00']);
        CardTransaction::factory()->for($activeCard, 'card')->create(['type' => CardTransactionType::Payment, 'amount' => '25.00']);
        CardTransaction::factory()->for($activeCard, 'card')->create(['type' => CardTransactionType::Consumption, 'amount' => '60.00']);
        CardTransaction::factory()->for($otherEventCard, 'card')->create(['type' => CardTransactionType::Credit, 'amount' => '999.00']);
        ConsumptionTransaction::factory()->for($activeCard, 'card')->create(['total_amount' => '60.00']);
        ConsumptionTransaction::factory()->for($secondActiveCard, 'card')->create(['total_amount' => '15.25']);
        ConsumptionTransaction::factory()->for($otherEventCard, 'card')->create(['total_amount' => '999.00']);

        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/events/{$event->id}/summary")
            ->assertOk()
            ->assertExactJson(['data' => [
                'tickets_sold' => 0,
                'ticket_revenue' => '0.00',
                'credits_added' => '100.00',
                'total_consumption' => '75.25',
                'amount_paid' => '25.00',
                'amount_pending' => '50.00',
                'active_cards' => 2,
                'revenue' => '125.00',
                'clients' => 3,
            ]]);
    }

    public function test_empty_event_summary_returns_zero_values(): void
    {
        $event = Event::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/events/{$event->id}/summary")
            ->assertOk()
            ->assertJsonPath('data.tickets_sold', 0)
            ->assertJsonPath('data.ticket_revenue', '0.00')
            ->assertJsonPath('data.credits_added', '0.00')
            ->assertJsonPath('data.total_consumption', '0.00')
            ->assertJsonPath('data.amount_paid', '0.00')
            ->assertJsonPath('data.amount_pending', '0.00')
            ->assertJsonPath('data.active_cards', 0)
            ->assertJsonPath('data.revenue', '0.00')
            ->assertJsonPath('data.clients', 0);
    }

    public function test_summary_requires_an_authenticated_admin_and_existing_event(): void
    {
        $event = Event::factory()->create();

        $this->getJson("/api/events/{$event->id}/summary")->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson("/api/events/{$event->id}/summary")->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson('/api/events/999999/summary')->assertNotFound();
    }
}
