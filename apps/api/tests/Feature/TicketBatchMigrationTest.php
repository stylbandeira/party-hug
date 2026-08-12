<?php

namespace Tests\Feature;

use App\Models\Event;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class TicketBatchMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_ticket_batches_table_has_the_expected_structure(): void
    {
        $this->assertTrue(Schema::hasColumns('ticket_batches', [
            'id', 'event_id', 'ticket_type_id', 'name', 'ticket_price',
            'ticket_price_with_credit', 'consumption_credit', 'quantity',
            'starts_at', 'ends_at', 'created_at', 'updated_at',
        ]));
    }

    public function test_ticket_batch_references_an_existing_event_and_ticket_type(): void
    {
        $event = Event::factory()->create();

        $this->expectException(QueryException::class);
        DB::table('ticket_batches')->insert($this->attributes(
            eventId: $event->id,
            ticketTypeId: 999999,
        ));
    }

    public function test_batch_names_are_unique_per_ticket_type_and_event(): void
    {
        [$eventId, $ticketTypeId] = $this->eventAndTicketType();
        $attributes = $this->attributes($eventId, $ticketTypeId);
        DB::table('ticket_batches')->insert($attributes);

        $this->expectException(QueryException::class);
        DB::table('ticket_batches')->insert($attributes);
    }

    public function test_deleting_a_ticket_type_cascades_its_batches(): void
    {
        [$eventId, $ticketTypeId] = $this->eventAndTicketType();
        DB::table('ticket_batches')->insert($this->attributes($eventId, $ticketTypeId));

        DB::table('ticket_types')->where('id', $ticketTypeId)->delete();

        $this->assertDatabaseCount('ticket_batches', 0);
    }

    /** @return array{int, int} */
    private function eventAndTicketType(): array
    {
        $event = Event::factory()->create();
        $ticketTypeId = DB::table('ticket_types')->insertGetId([
            'event_id' => $event->id,
            'name' => 'VIP',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return [$event->id, $ticketTypeId];
    }

    /** @return array<string, mixed> */
    private function attributes(int $eventId, int $ticketTypeId): array
    {
        return [
            'event_id' => $eventId,
            'ticket_type_id' => $ticketTypeId,
            'name' => 'Primeiro lote',
            'ticket_price' => '100.00',
            'ticket_price_with_credit' => '150.00',
            'consumption_credit' => '50.00',
            'quantity' => 500,
            'starts_at' => '2026-09-01 00:00:00',
            'ends_at' => '2026-09-10 23:59:59',
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
