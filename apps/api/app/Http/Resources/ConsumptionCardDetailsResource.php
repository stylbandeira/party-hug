<?php

namespace App\Http\Resources;

use App\Models\ConsumptionCard;
use Illuminate\Http\Request;

/** @mixin ConsumptionCard */
class ConsumptionCardDetailsResource extends ConsumptionCardResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            ...parent::toArray($request),
            'holder' => [
                'id' => $this->user->getKey(),
                'name' => $this->user->name,
                'email' => $this->user->email,
                'cpf' => $this->user->cpf,
                'rg' => $this->user->rg,
                'phone' => $this->user->phone,
            ],
            'event' => new EventResource($this->event),
            'movements' => CardMovementResource::collection($this->movements),
        ];
    }
}
