<?php

namespace Database\Factories;

use App\Models\ConsumptionTransaction;
use App\Models\ConsumptionTransactionItem;
use App\Models\EventProduct;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ConsumptionTransactionItem> */
class ConsumptionTransactionItemFactory extends Factory
{
    public function definition(): array
    {
        $transaction = ConsumptionTransaction::factory()->create();
        $eventProduct = EventProduct::factory()->for($transaction->card->event)->create();

        return [
            'consumption_transaction_id' => $transaction->id,
            'event_product_id' => $eventProduct->id,
            'quantity' => 2,
            'unit_price' => '12.50',
            'total_amount' => '25.00',
        ];
    }
}
