<?php

namespace Tests\Feature;

use App\Enums\EventPaymentMode;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class EventMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_events_table_has_the_expected_structure(): void
    {
        $this->assertTrue(Schema::hasColumns('events', [
            'id', 'name', 'starts_at', 'ends_at', 'payment_mode', 'status',
            'created_by', 'created_at', 'updated_at',
        ]));
    }

    public function test_payment_mode_defaults_to_prepaid(): void
    {
        $creator = User::factory()->admin()->create();
        $eventId = DB::table('events')->insertGetId([
            'name' => 'Party Hug Opening',
            'starts_at' => '2026-08-12 20:00:00',
            'ends_at' => '2026-08-13 04:00:00',
            'status' => 'draft',
            'created_by' => $creator->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->assertDatabaseHas('events', [
            'id' => $eventId,
            'payment_mode' => EventPaymentMode::Prepaid->value,
        ]);
    }

    public function test_created_by_references_an_existing_user(): void
    {
        $this->expectException(QueryException::class);
        DB::table('events')->insert([
            'name' => 'Invalid event',
            'starts_at' => '2026-08-12 20:00:00',
            'ends_at' => '2026-08-13 04:00:00',
            'status' => 'draft',
            'created_by' => 999999,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
