<?php

namespace App\Http\Resources;

use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class ClientPaymentHistoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $occurredAt = $this->resource->occurred_at;
        $event = $this->resource->card->event;

        return [
            'id' => $this->resource->public_id,
            'event' => ['id' => $event->getKey(), 'name' => $event->name],
            'total' => $this->resource->total_amount,
            'balance_used' => $this->resource->balance_used,
            'excess_amount' => $this->resource->excess_amount,
            'status' => $this->resource->final_status,
            'occurred_at' => $occurredAt instanceof CarbonInterface ? $occurredAt->toISOString() : null,
            'items' => $this->resource->items->map(fn ($item): array => [
                'id' => $item->getKey(),
                'name' => $item->eventProduct->product->name,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
                'total' => $item->total_amount,
            ])->values(),
        ];
    }
}
