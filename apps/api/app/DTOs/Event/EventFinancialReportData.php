<?php

namespace App\DTOs\Event;

use App\Models\Event;
use Illuminate\Support\Collection;

final readonly class EventFinancialReportData
{
    /**
     * @param  Collection<int, ProductSalesSummaryData>  $productSales
     * @param  Collection<int, TicketSalesSummaryData>  $ticketSales
     */
    public function __construct(
        public Event $event,
        public EventSummaryData $summary,
        public Collection $productSales,
        public Collection $ticketSales,
    ) {}
}
