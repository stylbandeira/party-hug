<?php

namespace Tests\Feature;

use App\Models\Event;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class TicketTypeMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_ticket_types_table_has_the_expected_structure(): void
    {
        $this->assertTrue(Schema::hasColumns('ticket_types', [
            'id', 'event_id', 'name', 'created_at', 'updated_at',
        ]));
    }

    public function test_ticket_type_belongs_to_an_existing_event(): void
    {
        $this->expectException(QueryException::class);

        DB::table('ticket_types')->insert([
            'event_id' => 999999,
            'name' => 'VIP',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_ticket_type_names_are_unique_within_each_event(): void
    {
        $event = Event::factory()->create();
        $attributes = [
            'event_id' => $event->id,
            'name' => 'Camarote',
            'created_at' => now(),
            'updated_at' => now(),
        ];
        DB::table('ticket_types')->insert($attributes);

        $this->expectException(QueryException::class);
        DB::table('ticket_types')->insert($attributes);
    }

    public function test_deleting_an_event_cascades_its_ticket_types(): void
    {
        $event = Event::factory()->create();
        DB::table('ticket_types')->insert([
            ['event_id' => $event->id, 'name' => 'Pista', 'created_at' => now(), 'updated_at' => now()],
            ['event_id' => $event->id, 'name' => 'VIP', 'created_at' => now(), 'updated_at' => now()],
            ['event_id' => $event->id, 'name' => 'Camarote', 'created_at' => now(), 'updated_at' => now()],
        ]);

        $event->delete();

        $this->assertDatabaseCount('ticket_types', 0);
    }
}
