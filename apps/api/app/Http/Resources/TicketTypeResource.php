<?php

namespace App\Http\Resources;

use App\Models\TicketType;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin TicketType */
class TicketTypeResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var TicketType $ticketType */
        $ticketType = $this->resource;
        $createdAt = $ticketType->getAttribute('created_at');
        $updatedAt = $ticketType->getAttribute('updated_at');

        return [
            'id' => $ticketType->getKey(),
            'event_id' => $ticketType->event_id,
            'name' => $ticketType->name,
            'batches' => $ticketType->relationLoaded('batches') ? TicketBatchResource::collection($ticketType->batches) : [],
            'created_at' => $createdAt instanceof CarbonInterface ? $createdAt->toISOString() : null,
            'updated_at' => $updatedAt instanceof CarbonInterface ? $updatedAt->toISOString() : null,
        ];
    }
}
