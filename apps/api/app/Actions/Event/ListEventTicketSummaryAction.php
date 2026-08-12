<?php

namespace App\Actions\Event;

use App\DTOs\Event\TicketSalesSummaryData;
use App\Models\Event;
use App\Models\TicketBatch;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Collection as SupportCollection;

final class ListEventTicketSummaryAction
{
    /** @return SupportCollection<int, TicketSalesSummaryData> */
    public function execute(Event $event): SupportCollection
    {
        /** @var Collection<int, TicketBatch> $batches */
        $batches = $event->ticketBatches()
            ->with('ticketType')
            ->orderBy('ticket_type_id')
            ->orderBy('starts_at')
            ->orderBy('id')
            ->get();

        return $batches->map(fn (TicketBatch $batch): TicketSalesSummaryData => new TicketSalesSummaryData(
            ticketTypeId: (int) $batch->ticket_type_id,
            ticketType: $batch->ticketType->name,
            ticketBatchId: (int) $batch->getKey(),
            ticketBatch: $batch->name,
            // Sales are not inferred from configured inventory. These values become non-zero
            // when the ticket sales persistence module is introduced.
            quantity: 0,
            revenue: '0.00',
            creditGranted: '0.00',
        ));
    }
}
