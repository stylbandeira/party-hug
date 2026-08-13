<?php

namespace App\Actions\Event;

use App\DTOs\Event\EventFinancialReportData;
use App\Models\Event;

final class ShowEventFinancialReportAction
{
    public function __construct(
        private readonly ShowEventSummaryAction $summaryAction,
        private readonly ListEventSalesSummaryAction $salesSummaryAction,
        private readonly ListEventTicketSummaryAction $ticketSummaryAction,
    ) {}

    public function execute(Event $event): EventFinancialReportData
    {
        return new EventFinancialReportData(
            event: $event,
            summary: $this->summaryAction->execute($event),
            productSales: $this->salesSummaryAction->execute($event),
            ticketSales: $this->ticketSummaryAction->execute($event),
        );
    }
}
