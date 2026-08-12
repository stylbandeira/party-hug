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
            'id' => $this->getKey(),
            'card_id' => $this->consumption_card_id,
            'total_amount' => $this->total_amount,
            'occurred_at' => $occurredAt instanceof CarbonInterface ? $occurredAt->toISOString() : null,
            'items' => ConsumptionTransactionItemResource::collection($this->items),
        ];
    }
}
