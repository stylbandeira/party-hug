<?php

namespace Tests\Feature;

use App\Enums\EventPaymentMode;
use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class EventModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_event_attributes_are_cast_to_dates_and_enums(): void
    {
        $event = Event::factory()->postpaid()->create(['status' => EventStatus::Active]);

        $this->assertInstanceOf(CarbonImmutable::class, $event->starts_at);
        $this->assertInstanceOf(CarbonImmutable::class, $event->ends_at);
        $this->assertSame(EventPaymentMode::Postpaid, $event->payment_mode);
        $this->assertSame(EventStatus::Active, $event->status);
    }

    public function test_admin_and_event_have_inverse_relationships(): void
    {
        $admin = User::factory()->admin()->create();
        $event = Event::factory()->for($admin, 'creator')->create();

        $this->assertTrue($event->creator->is($admin));
        $this->assertTrue($admin->createdEvents->contains($event));
    }

    public function test_non_admin_users_cannot_create_events(): void
    {
        $client = User::factory()->client()->create();

        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('Only admin and company users can create events.');

        Event::factory()->for($client, 'creator')->create();
    }
}
