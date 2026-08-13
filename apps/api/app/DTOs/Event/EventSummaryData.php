<?php

namespace App\DTOs\Event;

final readonly class EventSummaryData
{
    public function __construct(
        public int $ticketsSold,
        public string $ticketRevenue,
        public string $creditsAdded,
        public string $totalConsumption,
        public string $amountPaid,
        public string $amountPending,
        public int $activeCards,
        public string $revenue,
        public int $clients,
    ) {}
}
