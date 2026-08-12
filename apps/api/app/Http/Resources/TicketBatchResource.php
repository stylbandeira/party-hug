<?php

namespace App\Http\Resources;

use App\Models\TicketBatch;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin TicketBatch */
class TicketBatchResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var TicketBatch $batch */
        $batch = $this->resource;
        $startsAt = $batch->getAttribute('starts_at');
        $endsAt = $batch->getAttribute('ends_at');
        $createdAt = $batch->getAttribute('created_at');
        $updatedAt = $batch->getAttribute('updated_at');

        return [
            'id' => $batch->getKey(),
            'event_id' => $batch->event_id,
            'ticket_type_id' => $batch->ticket_type_id,
            'name' => $batch->name,
            'ticket_price' => $batch->ticket_price,
            'ticket_price_with_credit' => $batch->ticket_price_with_credit,
            'consumption_credit' => $batch->consumption_credit,
            'quantity' => $batch->quantity,
            'starts_at' => $startsAt instanceof CarbonInterface ? $startsAt->toISOString() : null,
            'ends_at' => $endsAt instanceof CarbonInterface ? $endsAt->toISOString() : null,
            'created_at' => $createdAt instanceof CarbonInterface ? $createdAt->toISOString() : null,
            'updated_at' => $updatedAt instanceof CarbonInterface ? $updatedAt->toISOString() : null,
        ];
    }
}
