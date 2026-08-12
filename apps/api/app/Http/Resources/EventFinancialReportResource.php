<?php

namespace App\Http\Resources;

use App\DTOs\Event\EventFinancialReportData;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin EventFinancialReportData */
final class EventFinancialReportResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'event' => new EventResource($this->event),
            'summary' => new EventSummaryResource($this->summary),
            'sales_by_product' => ProductSalesSummaryResource::collection($this->productSales),
            'tickets_by_batch' => TicketSalesSummaryResource::collection($this->ticketSales),
            'generated_at' => now()->toISOString(),
        ];
    }
}
