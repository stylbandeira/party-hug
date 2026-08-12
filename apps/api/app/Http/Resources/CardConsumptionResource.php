<?php

namespace App\Http\Resources;

use App\Models\ConsumptionTransaction;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ConsumptionTransaction */
final class CardConsumptionResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'transaction' => new ConsumptionTransactionResource($this->resource),
            'card' => new ConsumptionCardResource($this->card),
        ];
    }
}
