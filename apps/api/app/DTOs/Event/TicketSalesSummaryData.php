<?php

namespace App\DTOs\Event;

final readonly class TicketSalesSummaryData
{
    public function __construct(
        public int $ticketTypeId,
        public string $ticketType,
        public int $ticketBatchId,
        public string $ticketBatch,
        public int $quantity,
        public string $revenue,
        public string $creditGranted,
    ) {}
}
