<?php

namespace Tests\Feature\Event;

use App\Enums\EventPaymentMode;
use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class UpdateEventEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_replace_an_event_with_put(): void
    {
        $admin = User::factory()->admin()->create();
        $event = Event::factory()->for($admin, 'creator')->create();
        Sanctum::actingAs($admin);

        $this->putJson("/api/events/{$event->id}", $this->validPayload())
            ->assertOk()
            ->assertJsonPath('data.name', 'Evento atualizado')
            ->assertJsonPath('data.starts_at', '2026-10-10T18:00:00.000000Z')
            ->assertJsonPath('data.ends_at', '2026-10-10T22:00:00.000000Z')
            ->assertJsonPath('data.payment_mode', EventPaymentMode::Postpaid->value)
            ->assertJsonPath('data.created_by', $admin->id);

        $this->assertDatabaseHas('events', [
            'id' => $event->id,
            'name' => 'Evento atualizado',
            'created_by' => $admin->id,
        ]);
    }

    public function test_admin_can_partially_update_an_event_with_patch(): void
    {
        $admin = User::factory()->admin()->create();
        $event = Event::factory()->for($admin, 'creator')->create([
            'name' => 'Nome original',
            'starts_at' => '2026-09-20 20:00:00',
            'ends_at' => '2026-09-20 23:30:00',
            'payment_mode' => EventPaymentMode::Prepaid,
            'status' => EventStatus::Active,
        ]);
        Sanctum::actingAs($admin);

        $this->patchJson("/api/events/{$event->id}", ['name' => 'Novo nome'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Novo nome')
            ->assertJsonPath('data.starts_at', '2026-09-20T20:00:00.000000Z')
            ->assertJsonPath('data.payment_mode', EventPaymentMode::Prepaid->value)
            ->assertJsonPath('data.status', EventStatus::Active->value);
    }

    public function test_patch_validates_combined_existing_and_new_times(): void
    {
        $event = Event::factory()->create([
            'starts_at' => '2026-09-20 20:00:00',
            'ends_at' => '2026-09-20 23:30:00',
        ]);
        Sanctum::actingAs(User::query()->findOrFail($event->created_by));

        $this->patchJson("/api/events/{$event->id}", ['start_time' => '23:45'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('end_time');
    }

    public function test_admin_can_extend_an_event_to_multiple_days(): void
    {
        $event = Event::factory()->create([
            'starts_at' => '2026-09-20 20:00:00',
            'ends_at' => '2026-09-20 23:30:00',
        ]);
        Sanctum::actingAs(User::query()->findOrFail($event->created_by));

        $this->patchJson("/api/events/{$event->id}", [
            'end_date' => '2026-09-22',
            'end_time' => '08:00',
        ])
            ->assertOk()
            ->assertJsonPath('data.starts_at', '2026-09-20T20:00:00.000000Z')
            ->assertJsonPath('data.ends_at', '2026-09-22T08:00:00.000000Z');
    }

    public function test_put_requires_every_editable_field(): void
    {
        $event = Event::factory()->create();
        Sanctum::actingAs(User::query()->findOrFail($event->created_by));

        $this->putJson("/api/events/{$event->id}", ['name' => 'Incompleto'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['date', 'start_time', 'end_time', 'payment_mode']);
    }

    public function test_status_and_creator_cannot_be_changed_by_update_endpoint(): void
    {
        $event = Event::factory()->create();
        $admin = User::query()->findOrFail($event->created_by);
        $otherAdmin = User::factory()->admin()->create();
        Sanctum::actingAs($admin);

        $this->patchJson("/api/events/{$event->id}", [
            'status' => EventStatus::Cancelled->value,
            'created_by' => $otherAdmin->id,
        ])->assertUnprocessable()->assertJsonValidationErrors(['status', 'created_by']);

        $event->refresh();
        $this->assertSame(EventStatus::Draft, $event->status);
        $this->assertSame($admin->id, $event->created_by);
    }

    public function test_update_requires_admin_authentication_and_existing_event(): void
    {
        $event = Event::factory()->create();

        $this->patchJson("/api/events/{$event->id}", ['name' => 'Sem sessão'])->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->patchJson("/api/events/{$event->id}", ['name' => 'Cliente'])->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->patchJson('/api/events/999999', ['name' => 'Inexistente'])->assertNotFound();
    }

    /** @return array<string, string> */
    private function validPayload(): array
    {
        return [
            'name' => 'Evento atualizado',
            'date' => '2026-10-10',
            'start_time' => '18:00',
            'end_time' => '22:00',
            'payment_mode' => EventPaymentMode::Postpaid->value,
        ];
    }
}
