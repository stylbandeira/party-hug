<?php

namespace Database\Factories;

use App\Enums\EventPaymentMode;
use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Event>
 */
class EventFactory extends Factory
{
    public function definition(): array
    {
        $startsAt = fake()->dateTimeBetween('now', '+3 months');

        return [
            'name' => fake()->words(3, true),
            'starts_at' => $startsAt,
            'ends_at' => (clone $startsAt)->modify('+8 hours'),
            'payment_mode' => EventPaymentMode::Prepaid,
            'status' => EventStatus::Draft,
            'created_by' => User::factory()->company(),
        ];
    }

    public function postpaid(): static
    {
        return $this->state(fn (array $attributes) => [
            'payment_mode' => EventPaymentMode::Postpaid,
        ]);
    }
}
