<?php

namespace App\Http\Resources;

use App\DTOs\Report\SalesReportData;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin SalesReportData */
final class SalesReportResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'totals' => ['quantity' => $this->totalQuantity, 'amount' => $this->totalAmount],
            'by_product' => SalesReportGroupResource::collection($this->byProduct),
            'by_period' => SalesReportGroupResource::collection($this->byPeriod),
            'by_card' => SalesReportGroupResource::collection($this->byCard),
            'by_event' => SalesReportGroupResource::collection($this->byEvent),
        ];
    }
}
