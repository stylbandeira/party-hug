<?php

namespace Database\Factories;

use App\Enums\ProductStatus;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Product> */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->randomElement(['Água mineral', 'Refrigerante', 'Cerveja', 'Drink da casa']),
            'description' => fake()->optional()->sentence(),
            'price' => fake()->randomElement(['8.00', '12.50', '18.00', '25.90']),
            'status' => ProductStatus::Active,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['status' => ProductStatus::Inactive]);
    }
}
