<?php

namespace Tests\Feature\TicketType;

use App\Models\Event;
use App\Models\TicketBatch;
use App\Models\TicketType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TicketTypeCrudEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_a_ticket_type_for_an_event(): void
    {
        $event = Event::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson("/api/events/{$event->id}/ticket-types", ['name' => '  VIP  '])
            ->assertCreated()
            ->assertJsonPath('data.event_id', $event->id)
            ->assertJsonPath('data.name', 'VIP')
            ->assertJsonStructure(['data' => ['id', 'event_id', 'name', 'created_at', 'updated_at']]);

        $this->assertDatabaseHas('ticket_types', ['event_id' => $event->id, 'name' => 'VIP']);
    }

    public function test_name_is_required_and_unique_within_the_event(): void
    {
        $event = Event::factory()->create();
        TicketType::factory()->for($event)->create(['name' => 'Pista']);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson("/api/events/{$event->id}/ticket-types", ['name' => ''])
            ->assertUnprocessable()->assertJsonValidationErrors('name');
        $this->postJson("/api/events/{$event->id}/ticket-types", ['name' => ' Pista '])
            ->assertUnprocessable()->assertJsonValidationErrors('name');
    }

    public function test_same_name_can_be_used_in_different_events(): void
    {
        $firstEvent = Event::factory()->create();
        $secondEvent = Event::factory()->create();
        TicketType::factory()->for($firstEvent)->create(['name' => 'Camarote']);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson("/api/events/{$secondEvent->id}/ticket-types", ['name' => 'Camarote'])
            ->assertCreated();
    }

    public function test_admin_can_list_ticket_types_alphabetically_for_an_event(): void
    {
        $event = Event::factory()->create();
        TicketType::factory()->for($event)->create(['name' => 'VIP']);
        TicketType::factory()->for($event)->create(['name' => 'Camarote']);
        TicketType::factory()->for($event)->create(['name' => 'Pista']);
        TicketType::factory()->create(['name' => 'Outro evento']);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/events/{$event->id}/ticket-types")
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.name', 'Camarote')
            ->assertJsonPath('data.1.name', 'Pista')
            ->assertJsonPath('data.2.name', 'VIP');
    }

    public function test_admin_can_update_a_ticket_type(): void
    {
        $ticketType = TicketType::factory()->create(['name' => 'Pista']);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->patchJson("/api/events/{$ticketType->event_id}/ticket-types/{$ticketType->id}", ['name' => 'Pista Premium'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Pista Premium');

        $this->assertDatabaseHas('ticket_types', ['id' => $ticketType->id, 'name' => 'Pista Premium']);
    }

    public function test_admin_can_delete_a_ticket_type_and_its_batches(): void
    {
        $ticketType = TicketType::factory()->create();
        $batch = TicketBatch::factory()->forTicketType($ticketType)->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->deleteJson("/api/events/{$ticketType->event_id}/ticket-types/{$ticketType->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('ticket_types', ['id' => $ticketType->id]);
        $this->assertDatabaseMissing('ticket_batches', ['id' => $batch->id]);
    }

    public function test_nested_binding_rejects_a_ticket_type_from_another_event(): void
    {
        $event = Event::factory()->create();
        $otherTicketType = TicketType::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->patchJson("/api/events/{$event->id}/ticket-types/{$otherTicketType->id}", ['name' => 'Inválido'])
            ->assertNotFound();
        $this->deleteJson("/api/events/{$event->id}/ticket-types/{$otherTicketType->id}")
            ->assertNotFound();
    }

    public function test_crud_requires_an_authenticated_admin(): void
    {
        $event = Event::factory()->create();
        $path = "/api/events/{$event->id}/ticket-types";

        $this->getJson($path)->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson($path)->assertForbidden();
        $this->postJson($path, ['name' => 'VIP'])->assertForbidden();
    }
}
