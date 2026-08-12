<?php

namespace Tests\Feature\Event;

use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class EventImageEndpointTest extends TestCase
{
    public function test_event_image_is_publicly_available_without_a_storage_symlink(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('events/event.png', 'image-content');

        $this->get('/event-images/event.png')
            ->assertOk()
            ->assertHeader('cache-control', 'immutable, max-age=31536000, public')
            ->assertHeader('x-content-type-options', 'nosniff');
    }

    public function test_unknown_event_image_returns_not_found(): void
    {
        Storage::fake('public');

        $this->get('/event-images/missing.png')->assertNotFound();
    }

    public function test_event_image_route_does_not_accept_nested_paths(): void
    {
        Storage::fake('public');

        $this->get('/event-images/../.env')->assertNotFound();
    }
}
