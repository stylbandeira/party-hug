<?php

namespace Tests\Feature\Event;

use App\Enums\EventPaymentMode;
use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ShowEventEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_an_event(): void
    {
        $admin = User::factory()->admin()->create();
        $event = Event::factory()->for($admin, 'creator')->create([
            'name' => 'Festival Party Hug',
            'starts_at' => '2026-09-20 20:00:00',
            'ends_at' => '2026-09-20 23:30:00',
            'payment_mode' => EventPaymentMode::Postpaid,
            'status' => EventStatus::Active,
        ]);
        Sanctum::actingAs($admin);

        $this->getJson("/api/events/{$event->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $event->id)
            ->assertJsonPath('data.name', 'Festival Party Hug')
            ->assertJsonPath('data.starts_at', '2026-09-20T20:00:00.000000Z')
            ->assertJsonPath('data.ends_at', '2026-09-20T23:30:00.000000Z')
            ->assertJsonPath('data.payment_mode', EventPaymentMode::Postpaid->value)
            ->assertJsonPath('data.status', EventStatus::Active->value)
            ->assertJsonPath('data.created_by', $admin->id)
            ->assertJsonStructure(['data' => [
                'id', 'name', 'starts_at', 'ends_at', 'payment_mode', 'status',
                'created_by', 'created_at', 'updated_at',
            ]]);
    }

    public function test_returns_not_found_for_an_unknown_event(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson('/api/events/999999')->assertNotFound();
    }

    public function test_visualization_requires_an_authenticated_admin(): void
    {
        $event = Event::factory()->create();

        $this->getJson("/api/events/{$event->id}")->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson("/api/events/{$event->id}")->assertForbidden();
    }
}
