<?php

namespace Database\Factories;

use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\EventProduct;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ConsumptionTransaction> */
class ConsumptionTransactionFactory extends Factory
{
    public function definition(): array
    {
        $card = ConsumptionCard::factory()->create();
        $eventProduct = EventProduct::factory()->for($card->event)->create();

        return [
            'consumption_card_id' => $card->id,
            'event_product_id' => $eventProduct->id,
            'quantity' => 2,
            'unit_price' => '12.50',
            'total_amount' => '25.00',
            'occurred_at' => now(),
        ];
    }
}
