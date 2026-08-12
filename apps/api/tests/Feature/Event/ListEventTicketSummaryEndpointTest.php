<?php

namespace Tests\Feature\Event;

use App\Models\Event;
use App\Models\TicketBatch;
use App\Models\TicketType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ListEventTicketSummaryEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_receives_each_ticket_type_and_batch_without_treating_inventory_as_sales(): void
    {
        $event = Event::factory()->create();
        $vip = TicketType::factory()->for($event)->create(['name' => 'VIP']);
        $track = TicketType::factory()->for($event)->create(['name' => 'Pista']);
        $vipBatch = $this->batch($vip, 'Lote VIP', 100);
        $trackBatch = $this->batch($track, 'Primeiro lote', 500);
        $otherEvent = Event::factory()->create();
        $this->batch(TicketType::factory()->for($otherEvent)->create(['name' => 'Camarote']), 'Outro lote', 200);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/events/{$event->id}/ticket-summary")
            ->assertOk()
            ->assertExactJson(['data' => [
                [
                    'ticket_type_id' => $vip->id,
                    'ticket_type' => 'VIP',
                    'ticket_batch_id' => $vipBatch->id,
                    'ticket_batch' => 'Lote VIP',
                    'quantity' => 0,
                    'revenue' => '0.00',
                    'credit_granted' => '0.00',
                ],
                [
                    'ticket_type_id' => $track->id,
                    'ticket_type' => 'Pista',
                    'ticket_batch_id' => $trackBatch->id,
                    'ticket_batch' => 'Primeiro lote',
                    'quantity' => 0,
                    'revenue' => '0.00',
                    'credit_granted' => '0.00',
                ],
            ]]);
    }

    public function test_ticket_summary_can_be_empty(): void
    {
        $event = Event::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/events/{$event->id}/ticket-summary")
            ->assertOk()
            ->assertExactJson(['data' => []]);
    }

    public function test_ticket_summary_requires_an_authenticated_admin_and_existing_event(): void
    {
        $event = Event::factory()->create();

        $this->getJson("/api/events/{$event->id}/ticket-summary")->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson("/api/events/{$event->id}/ticket-summary")->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson('/api/events/999999/ticket-summary')->assertNotFound();
    }

    private function batch(TicketType $ticketType, string $name, int $quantity): TicketBatch
    {
        return TicketBatch::query()->create([
            'event_id' => $ticketType->event_id,
            'ticket_type_id' => $ticketType->id,
            'name' => $name,
            'ticket_price' => '100.00',
            'ticket_price_with_credit' => '150.00',
            'consumption_credit' => '50.00',
            'quantity' => $quantity,
            'starts_at' => '2026-09-01 00:00:00',
            'ends_at' => '2026-09-30 23:59:59',
        ]);
    }
}
