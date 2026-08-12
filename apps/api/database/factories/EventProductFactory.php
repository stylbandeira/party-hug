<?php

namespace Database\Factories;

use App\Models\Event;
use App\Models\EventProduct;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<EventProduct> */
class EventProductFactory extends Factory
{
    public function definition(): array
    {
        return [
            'event_id' => Event::factory(),
            'product_id' => Product::factory(),
            'price' => null,
            'is_available' => true,
        ];
    }

    public function unavailable(): static
    {
        return $this->state(fn () => ['is_available' => false]);
    }
}
