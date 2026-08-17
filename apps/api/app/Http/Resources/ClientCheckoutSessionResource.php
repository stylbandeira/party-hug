<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class ClientCheckoutSessionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $order = $this->resource->order;

        return [
            'id' => $this->resource->public_id,
            'establishment' => $order->company->name,
            'event' => ['id' => $order->event->getKey(), 'name' => $order->event->name],
            'total' => $order->total_amount,
            'expires_at' => $this->resource->expires_at,
            'items' => $order->items->map(fn ($item): array => [
                'name' => $item->product_name,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
                'total' => $item->total_amount,
            ])->values(),
        ];
    }
}
