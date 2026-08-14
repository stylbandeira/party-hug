<?php

namespace App\Http\Resources;

use App\Models\SellerOrderItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class SellerOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->resource->getAttribute('public_id'),
            'status' => $this->resource->getAttribute('status'),
            'company_id' => $this->resource->getAttribute('company_id'),
            'event_id' => $this->resource->getAttribute('event_id'),
            'seller_id' => $this->resource->getAttribute('seller_id'),
            'total' => $this->resource->getAttribute('total_amount'),
            'expires_at' => $this->resource->getAttribute('expires_at'),
            'items' => $this->whenLoaded('items', fn () => $this->resource->items->map(
                fn (SellerOrderItem $item): array => [
                    'event_product_id' => $item->getAttribute('event_product_id'),
                    'name' => $item->getAttribute('product_name'),
                    'quantity' => $item->getAttribute('quantity'),
                    'unit_price' => $item->getAttribute('unit_price'),
                    'subtotal' => $item->getAttribute('total_amount'),
                ],
            )->values()),
        ];
    }
}
