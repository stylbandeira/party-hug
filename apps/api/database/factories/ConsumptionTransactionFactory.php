<?php

namespace Database\Factories;

use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ConsumptionTransaction> */
class ConsumptionTransactionFactory extends Factory
{
    public function definition(): array
    {
        $card = ConsumptionCard::factory()->create();

        return [
            'consumption_card_id' => $card->id,
            'total_amount' => '25.00',
            'occurred_at' => now(),
        ];
    }
}
