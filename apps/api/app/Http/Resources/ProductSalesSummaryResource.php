<?php

namespace App\Http\Resources;

use App\DTOs\Event\ProductSalesSummaryData;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ProductSalesSummaryData */
final class ProductSalesSummaryResource extends JsonResource
{
    /** @return array<string, int|string> */
    public function toArray(Request $request): array
    {
        return [
            'product_id' => $this->productId,
            'product_name' => $this->productName,
            'quantity' => $this->quantity,
            'average_unit_price' => $this->averageUnitPrice,
            'amount' => $this->amount,
        ];
    }
}
