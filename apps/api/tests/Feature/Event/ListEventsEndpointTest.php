<?php

namespace Tests\Feature\Event;

use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ListEventsEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_receives_paginated_events_ordered_by_most_recent_date(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());
        Event::factory()->create(['name' => 'Antigo', 'starts_at' => '2026-09-01 20:00:00', 'ends_at' => '2026-09-01 23:00:00']);
        Event::factory()->create(['name' => 'Recente', 'starts_at' => '2026-09-03 20:00:00', 'ends_at' => '2026-09-03 23:00:00']);
        Event::factory()->create(['name' => 'Intermediário', 'starts_at' => '2026-09-02 20:00:00', 'ends_at' => '2026-09-02 23:00:00']);

        $this->getJson('/api/events?per_page=2&page=1')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Recente')
            ->assertJsonPath('data.1.name', 'Intermediário')
            ->assertJsonPath('meta.current_page', 1)
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonPath('meta.total', 3)
            ->assertJsonStructure(['data', 'links', 'meta']);
    }

    public function test_filters_events_by_status(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());
        Event::factory()->create(['name' => 'Ativo', 'status' => EventStatus::Active]);
        Event::factory()->create(['name' => 'Rascunho', 'status' => EventStatus::Draft]);

        $this->getJson('/api/events?status=active')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Ativo');
    }

    public function test_filters_events_by_start_date(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());
        Event::factory()->create(['name' => 'Dia correto', 'starts_at' => '2026-09-20 20:00:00', 'ends_at' => '2026-09-20 23:00:00']);
        Event::factory()->create(['name' => 'Outro dia', 'starts_at' => '2026-09-21 20:00:00', 'ends_at' => '2026-09-21 23:00:00']);

        $this->getJson('/api/events?date=2026-09-20')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Dia correto');
    }

    public function test_searches_name_case_insensitively_and_ignores_outer_spaces(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());
        Event::factory()->create(['name' => 'Festival Party Hug']);
        Event::factory()->create(['name' => 'Outro Evento']);

        $this->getJson('/api/events?search=%20%20PARTY%20%20')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Festival Party Hug');
    }

    public function test_filters_can_be_combined(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());
        Event::factory()->create(['name' => 'Festival esperado', 'status' => EventStatus::Active, 'starts_at' => '2026-09-20 20:00:00', 'ends_at' => '2026-09-20 23:00:00']);
        Event::factory()->create(['name' => 'Festival rascunho', 'status' => EventStatus::Draft, 'starts_at' => '2026-09-20 20:00:00', 'ends_at' => '2026-09-20 23:00:00']);
        Event::factory()->create(['name' => 'Festival outro dia', 'status' => EventStatus::Active, 'starts_at' => '2026-09-21 20:00:00', 'ends_at' => '2026-09-21 23:00:00']);

        $this->getJson('/api/events?status=active&date=2026-09-20&search=festival')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Festival esperado');
    }

    public function test_rejects_invalid_filters(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson('/api/events?status=unknown&date=20-09-2026&page=0&per_page=101')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['status', 'date', 'page', 'per_page']);
    }

    public function test_listing_requires_an_authenticated_admin(): void
    {
        $this->getJson('/api/events')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson('/api/events')->assertForbidden();
    }
}
