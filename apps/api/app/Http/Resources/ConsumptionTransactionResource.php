<?php

namespace App\Http\Resources;

use App\Models\ConsumptionTransaction;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ConsumptionTransaction */
class ConsumptionTransactionResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $occurredAt = $this->getAttribute('occurred_at');

        return [
            'id' => $this->public_id ?? $this->getKey(),
            'card_id' => $this->consumption_card_id,
            'order_id' => $this->seller_order_id,
            'total_amount' => $this->total_amount,
            'balance_used' => $this->balance_used,
            'excess_amount' => $this->excess_amount,
            'initial_status' => $this->initial_status,
            'status' => $this->final_status,
            'occurred_at' => $occurredAt instanceof CarbonInterface ? $occurredAt->toISOString() : null,
            'items' => ConsumptionTransactionItemResource::collection($this->items),
        ];
    }
}
