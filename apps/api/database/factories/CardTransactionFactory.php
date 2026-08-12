<?php

namespace Database\Factories;

use App\Enums\CardTransactionType;
use App\Models\CardTransaction;
use App\Models\ConsumptionCard;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<CardTransaction> */
class CardTransactionFactory extends Factory
{
    public function definition(): array
    {
        return [
            'consumption_card_id' => ConsumptionCard::factory(),
            'type' => CardTransactionType::Consumption,
            'amount' => '25.00',
            'description' => 'Consumo no evento',
            'occurred_at' => now(),
            'reference_type' => null,
            'reference_id' => null,
            'metadata' => null,
            'created_by' => null,
        ];
    }
}
