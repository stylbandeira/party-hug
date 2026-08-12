<?php

namespace Database\Factories;

use App\Enums\CardMovementType;
use App\Models\CardMovement;
use App\Models\ConsumptionCard;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<CardMovement> */
class CardMovementFactory extends Factory
{
    public function definition(): array
    {
        return [
            'consumption_card_id' => ConsumptionCard::factory(),
            'type' => CardMovementType::Consumption,
            'amount' => '25.00',
            'description' => fake()->randomElement(['Consumo no bar', 'Crédito adicionado', 'Pagamento']),
            'occurred_at' => now(),
        ];
    }
}
