<?php

namespace Tests\Feature\Seller;

use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\EventSellerAssignment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

final class SellerEventAvailabilityEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_seller_only_sees_assigned_events_with_temporal_and_operational_availability(): void
    {
        $company = User::factory()->company()->create();
        $seller = User::factory()->seller()->create();
        $future = $this->assignedEvent($company, $seller, now()->addHour(), now()->addHours(2), EventStatus::Active);
        $started = $this->assignedEvent($company, $seller, now()->subHours(3), now()->subHour(), EventStatus::Active);
        $closed = $this->assignedEvent($company, $seller, now()->subHours(3), now()->addHour(), EventStatus::Finished);
        Event::factory()->for($company, 'creator')->create(['status' => EventStatus::Active, 'starts_at' => now()->subHour()]);

        Sanctum::actingAs($seller);
        $response = $this->getJson('/api/seller/events')->assertOk()->assertJsonCount(3, 'data');
        $events = collect($response->json('data'))->keyBy('id');

        $this->assertFalse($events[$future->id]['sales_available']);
        $this->assertTrue($events[$started->id]['sales_available']);
        $this->assertFalse($events[$closed->id]['sales_available']);
    }

    public function test_future_and_closed_events_cannot_open_catalog_and_non_seller_is_forbidden(): void
    {
        $company = User::factory()->company()->create();
        $seller = User::factory()->seller()->create();
        $future = $this->assignedEvent($company, $seller, now()->addHour(), now()->addHours(2), EventStatus::Active);
        $closed = $this->assignedEvent($company, $seller, now()->subHours(2), now()->subHour(), EventStatus::Finished);

        Sanctum::actingAs($seller);
        $this->getJson("/api/seller/events/{$future->id}/products")->assertStatus(409);
        $this->getJson("/api/seller/events/{$closed->id}/products")->assertStatus(409);

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson('/api/seller/events')->assertForbidden();
    }

    private function assignedEvent(User $company, User $seller, $startsAt, $endsAt, EventStatus $status): Event
    {
        $event = Event::factory()->for($company, 'creator')->create(['starts_at' => $startsAt, 'ends_at' => $endsAt, 'status' => $status]);
        EventSellerAssignment::query()->create(['event_id' => $event->id, 'seller_id' => $seller->id, 'assigned_by' => $company->id, 'is_active' => true]);

        return $event;
    }
}
