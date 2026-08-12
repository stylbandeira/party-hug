<?php

namespace Database\Factories;

use App\Models\TicketBatch;
use App\Models\TicketType;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<TicketBatch> */
class TicketBatchFactory extends Factory
{
    public function definition(): array
    {
        $startsAt = fake()->dateTimeBetween('now', '+1 month');
        $ticketType = TicketType::factory()->create();

        return [
            'event_id' => $ticketType->event_id,
            'ticket_type_id' => $ticketType->id,
            'name' => fake()->unique()->randomElement(['Primeiro lote', 'Segundo lote', 'Lote final']),
            'ticket_price' => '100.00',
            'ticket_price_with_credit' => '150.00',
            'consumption_credit' => '50.00',
            'quantity' => 500,
            'starts_at' => $startsAt,
            'ends_at' => (clone $startsAt)->modify('+7 days'),
        ];
    }

    public function forTicketType(TicketType $ticketType): static
    {
        return $this->state(fn (array $attributes) => [
            'event_id' => $ticketType->event_id,
            'ticket_type_id' => $ticketType->id,
        ]);
    }
}
