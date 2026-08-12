<?php

namespace Tests\Feature\TicketBatch;

use App\Models\TicketBatch;
use App\Models\TicketType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TicketBatchCrudEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_a_batch_with_consumption_prices(): void
    {
        $ticketType = TicketType::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson($this->path($ticketType), $this->payload())
            ->assertCreated()
            ->assertJsonPath('data.name', 'Primeiro lote')
            ->assertJsonPath('data.ticket_price', '100.00')
            ->assertJsonPath('data.ticket_price_with_credit', '150.00')
            ->assertJsonPath('data.consumption_credit', '50.00')
            ->assertJsonPath('data.quantity', 500)
            ->assertJsonPath('data.ticket_type_id', $ticketType->id)
            ->assertJsonPath('data.event_id', $ticketType->event_id);

        $this->assertDatabaseHas('ticket_batches', [
            'ticket_type_id' => $ticketType->id,
            'ticket_price' => 100,
            'ticket_price_with_credit' => 150,
            'consumption_credit' => 50,
        ]);
    }

    public function test_rejects_invalid_money_quantity_and_period(): void
    {
        $ticketType = TicketType::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson($this->path($ticketType), $this->payload([
            'ticket_price' => '-1.00',
            'ticket_price_with_credit' => '10.999',
            'consumption_credit' => '-5.00',
            'quantity' => 0,
            'ends_at' => '2026-09-01 00:00:00',
        ]))->assertUnprocessable()->assertJsonValidationErrors([
            'ticket_price', 'ticket_price_with_credit', 'consumption_credit', 'quantity', 'ends_at',
        ]);
    }

    public function test_admin_can_list_batches_in_start_order(): void
    {
        $ticketType = TicketType::factory()->create();
        TicketBatch::factory()->forTicketType($ticketType)->create(['name' => 'Segundo', 'starts_at' => '2026-09-10 00:00:00']);
        TicketBatch::factory()->forTicketType($ticketType)->create(['name' => 'Primeiro', 'starts_at' => '2026-09-01 00:00:00']);
        TicketBatch::factory()->create(['name' => 'Outro tipo']);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson($this->path($ticketType))
            ->assertOk()->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Primeiro')
            ->assertJsonPath('data.1.name', 'Segundo');
    }

    public function test_admin_can_update_a_batch_partially(): void
    {
        $batch = TicketBatch::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->patchJson($this->path($batch->ticketType, $batch), [
            'ticket_price_with_credit' => '175.50',
            'consumption_credit' => '75.50',
        ])->assertOk()
            ->assertJsonPath('data.ticket_price_with_credit', '175.50')
            ->assertJsonPath('data.consumption_credit', '75.50');
    }

    public function test_put_requires_all_batch_fields(): void
    {
        $batch = TicketBatch::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->putJson($this->path($batch->ticketType, $batch), ['name' => 'Incompleto'])
            ->assertUnprocessable()->assertJsonValidationErrors([
                'ticket_price', 'ticket_price_with_credit', 'consumption_credit',
                'quantity', 'starts_at', 'ends_at',
            ]);
    }

    public function test_admin_can_delete_a_batch(): void
    {
        $batch = TicketBatch::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->deleteJson($this->path($batch->ticketType, $batch))->assertNoContent();
        $this->assertDatabaseMissing('ticket_batches', ['id' => $batch->id]);
    }

    public function test_scoped_binding_rejects_batch_from_another_type_or_event(): void
    {
        $ticketType = TicketType::factory()->create();
        $otherBatch = TicketBatch::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->patchJson($this->path($ticketType, $otherBatch), ['name' => 'Inválido'])->assertNotFound();
        $this->deleteJson($this->path($ticketType, $otherBatch))->assertNotFound();
    }

    public function test_crud_requires_an_authenticated_admin(): void
    {
        $ticketType = TicketType::factory()->create();
        $path = $this->path($ticketType);

        $this->getJson($path)->assertUnauthorized();
        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson($path)->assertForbidden();
        $this->postJson($path, $this->payload())->assertForbidden();
    }

    private function path(TicketType $ticketType, ?TicketBatch $batch = null): string
    {
        $path = "/api/events/{$ticketType->event_id}/ticket-types/{$ticketType->id}/batches";

        return $batch ? "{$path}/{$batch->id}" : $path;
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return [
            'name' => 'Primeiro lote',
            'ticket_price' => '100.00',
            'ticket_price_with_credit' => '150.00',
            'consumption_credit' => '50.00',
            'quantity' => 500,
            'starts_at' => '2026-09-01 00:00:00',
            'ends_at' => '2026-09-10 23:59:59',
            ...$overrides,
        ];
    }
}
