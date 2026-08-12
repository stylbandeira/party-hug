<?php

namespace Tests\Feature\Event;

use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ListEventHistoryEndpointTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    public function test_admin_receives_only_past_events_paginated_in_recent_order(): void
    {
        CarbonImmutable::setTestNow('2026-08-12 12:00:00');
        Sanctum::actingAs(User::factory()->admin()->create());
        $this->event('Antigo', '2026-07-01', EventStatus::Finished);
        $this->event('Recente', '2026-08-10', EventStatus::Finished);
        $this->event('Intermediário', '2026-08-01', EventStatus::Cancelled);
        $this->event('Futuro', '2026-08-20', EventStatus::Active);

        $this->getJson('/api/events/history?per_page=2')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Recente')
            ->assertJsonPath('data.1.name', 'Intermediário')
            ->assertJsonPath('meta.total', 3)
            ->assertJsonStructure(['data', 'links', 'meta']);
    }

    public function test_history_filters_by_normalized_name_period_and_status(): void
    {
        CarbonImmutable::setTestNow('2026-08-12 12:00:00');
        Sanctum::actingAs(User::factory()->admin()->create());
        $this->event('Festival Party Hug', '2026-07-15', EventStatus::Finished);
        $this->event('Festival cancelado', '2026-07-15', EventStatus::Cancelled);
        $this->event('Festival fora do período', '2026-06-01', EventStatus::Finished);
        $this->event('Outro evento', '2026-07-15', EventStatus::Finished);

        $this->getJson('/api/events/history?name=%20%20FESTIVAL%20%20PARTY%20%20HUG%20&date_from=2026-07-01&date_to=2026-07-31&status=finished')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Festival Party Hug');
    }

    public function test_history_validates_filters(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson('/api/events/history?date_from=2026-08-10&date_to=2026-08-01&status=invalid&page=0&per_page=101')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['date_to', 'status', 'page', 'per_page']);
    }

    public function test_history_requires_an_authenticated_admin(): void
    {
        $this->getJson('/api/events/history')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson('/api/events/history')->assertForbidden();
    }

    private function event(string $name, string $date, EventStatus $status): Event
    {
        return Event::factory()->create([
            'name' => $name,
            'status' => $status,
            'starts_at' => "{$date} 20:00:00",
            'ends_at' => "{$date} 23:00:00",
        ]);
    }
}
