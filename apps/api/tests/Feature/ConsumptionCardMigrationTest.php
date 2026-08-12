<?php

namespace Tests\Feature;

use App\Enums\ConsumptionCardStatus;
use App\Models\Event;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ConsumptionCardMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_consumption_cards_table_has_the_expected_structure(): void
    {
        $this->assertTrue(Schema::hasColumns('consumption_cards', [
            'id', 'event_id', 'user_id', 'code', 'qr_code', 'status',
            'credit_balance', 'amount_consumed', 'amount_due', 'created_at', 'updated_at',
        ]));
    }

    public function test_card_references_event_and_user_and_defaults_financial_values(): void
    {
        $event = Event::factory()->create();
        $user = User::factory()->client()->create();

        $id = DB::table('consumption_cards')->insertGetId([
            'event_id' => $event->id,
            'user_id' => $user->id,
            'code' => 'CARD-001',
            'qr_code' => 'QR-001',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $card = DB::table('consumption_cards')->find($id);
        $this->assertSame(ConsumptionCardStatus::Active->value, $card->status);
        $this->assertEquals(0, $card->credit_balance);
        $this->assertEquals(0, $card->amount_consumed);
        $this->assertEquals(0, $card->amount_due);
    }

    public function test_card_code_is_unique(): void
    {
        $event = Event::factory()->create();
        $user = User::factory()->client()->create();
        DB::table('consumption_cards')->insert($this->attributes($event->id, $user->id));

        $this->expectException(QueryException::class);
        DB::table('consumption_cards')->insert($this->attributes($event->id, $user->id));
    }

    public function test_deleting_event_cascades_its_cards(): void
    {
        $event = Event::factory()->create();
        $user = User::factory()->client()->create();
        DB::table('consumption_cards')->insert($this->attributes($event->id, $user->id));

        $event->delete();

        $this->assertDatabaseCount('consumption_cards', 0);
    }

    /** @return array<string, mixed> */
    private function attributes(int $eventId, int $userId): array
    {
        return [
            'event_id' => $eventId,
            'user_id' => $userId,
            'code' => 'CARD-001',
            'qr_code' => 'QR-001',
            'status' => ConsumptionCardStatus::Active->value,
            'credit_balance' => '0.00',
            'amount_consumed' => '0.00',
            'amount_due' => '0.00',
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
