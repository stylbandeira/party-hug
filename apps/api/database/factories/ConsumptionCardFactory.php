<?php

namespace Database\Factories;

use App\Enums\ConsumptionCardStatus;
use App\Models\ConsumptionCard;
use App\Models\Event;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ConsumptionCard> */
class ConsumptionCardFactory extends Factory
{
    public function definition(): array
    {
        return [
            'event_id' => Event::factory(),
            'user_id' => User::factory()->client(),
            'code' => fake()->unique()->bothify('CARD-########'),
            'qr_code' => fake()->unique()->uuid(),
            'status' => ConsumptionCardStatus::Active,
            'credit_balance' => '90.00',
            'amount_consumed' => '50.00',
            'amount_due' => '0.00',
        ];
    }

    public function blocked(): static
    {
        return $this->state(fn () => ['status' => ConsumptionCardStatus::Blocked]);
    }

    public function closed(): static
    {
        return $this->state(fn () => ['status' => ConsumptionCardStatus::Closed]);
    }
}
