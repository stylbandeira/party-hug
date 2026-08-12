<?php

namespace Tests\Feature\Event;

use App\Models\Event;
use App\Models\TicketBatch;
use App\Models\TicketType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DeleteEventEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_delete_event_and_its_related_data_and_images(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('events/card.jpg', 'card');
        Storage::disk('public')->put('events/cover.jpg', 'cover');

        $admin = User::factory()->admin()->create();
        $event = Event::factory()->for($admin, 'creator')->create([
            'image_path' => 'events/card.jpg',
            'cover_image_path' => 'events/cover.jpg',
        ]);
        $ticketType = TicketType::factory()->for($event)->create();
        $batch = TicketBatch::factory()->for($event)->for($ticketType)->create();
        Sanctum::actingAs($admin);

        $this->deleteJson("/api/events/{$event->id}")->assertNoContent();

        $this->assertModelMissing($event);
        $this->assertModelMissing($ticketType);
        $this->assertModelMissing($batch);
        Storage::disk('public')->assertMissing(['events/card.jpg', 'events/cover.jpg']);
    }

    public function test_delete_requires_admin_authentication_and_existing_event(): void
    {
        $event = Event::factory()->create();

        $this->deleteJson("/api/events/{$event->id}")->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->deleteJson("/api/events/{$event->id}")->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->deleteJson('/api/events/999999')->assertNotFound();
    }
}
