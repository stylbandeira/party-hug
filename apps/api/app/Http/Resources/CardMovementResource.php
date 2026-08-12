<?php

namespace App\Http\Resources;

use App\Enums\CardMovementType;
use App\Models\CardMovement;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin CardMovement */
class CardMovementResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $type = $this->getAttribute('type');
        $occurredAt = $this->getAttribute('occurred_at');

        return [
            'id' => $this->getKey(),
            'type' => $type instanceof CardMovementType ? $type->value : null,
            'amount' => $this->amount,
            'description' => $this->description,
            'occurred_at' => $occurredAt instanceof CarbonInterface ? $occurredAt->toISOString() : null,
        ];
    }
}
