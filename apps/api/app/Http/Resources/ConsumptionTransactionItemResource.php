<?php

namespace App\Http\Resources;

use App\Models\ConsumptionTransactionItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ConsumptionTransactionItem */
class ConsumptionTransactionItemResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $product = $this->eventProduct->product;

        return [
            'id' => $this->getKey(),
            'product' => [
                'id' => $product->getKey(),
                'name' => $product->name,
                'description' => $product->description,
            ],
            'quantity' => $this->quantity,
            'unit_price' => $this->unit_price,
            'total_amount' => $this->total_amount,
        ];
    }
}
