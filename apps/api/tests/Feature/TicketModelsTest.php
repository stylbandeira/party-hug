<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\TicketBatch;
use App\Models\TicketType;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class TicketModelsTest extends TestCase
{
    use RefreshDatabase;

    public function test_event_ticket_type_and_batch_have_inverse_relationships(): void
    {
        $event = Event::factory()->create();
        $ticketType = TicketType::factory()->for($event)->create(['name' => 'VIP']);
        $batch = TicketBatch::factory()->forTicketType($ticketType)->create();

        $this->assertTrue($ticketType->event->is($event));
        $this->assertTrue($event->ticketTypes->contains($ticketType));
        $this->assertTrue($batch->ticketType->is($ticketType));
        $this->assertTrue($ticketType->batches->contains($batch));
        $this->assertTrue($batch->event->is($event));
        $this->assertTrue($event->ticketBatches->contains($batch));
    }

    public function test_ticket_batch_casts_money_quantity_and_dates(): void
    {
        $batch = TicketBatch::factory()->create([
            'ticket_price' => 100,
            'ticket_price_with_credit' => 150.5,
            'consumption_credit' => 50,
            'quantity' => '500',
        ]);

        $this->assertSame('100.00', $batch->ticket_price);
        $this->assertSame('150.50', $batch->ticket_price_with_credit);
        $this->assertSame('50.00', $batch->consumption_credit);
        $this->assertSame(500, $batch->quantity);
        $this->assertInstanceOf(CarbonImmutable::class, $batch->starts_at);
        $this->assertInstanceOf(CarbonImmutable::class, $batch->ends_at);
    }

    public function test_batch_and_ticket_type_must_belong_to_the_same_event(): void
    {
        $ticketType = TicketType::factory()->create();
        $otherEvent = Event::factory()->create();

        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('The ticket batch and ticket type must belong to the same event.');

        TicketBatch::factory()->forTicketType($ticketType)->create(['event_id' => $otherEvent->id]);
    }
}
