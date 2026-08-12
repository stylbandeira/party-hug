<?php

namespace App\DTOs\TicketBatch;

use Carbon\CarbonImmutable;

final readonly class SaveTicketBatchData
{
    public function __construct(
        public string $name,
        public string $ticketPrice,
        public string $ticketPriceWithCredit,
        public string $consumptionCredit,
        public int $quantity,
        public CarbonImmutable $startsAt,
        public CarbonImmutable $endsAt,
    ) {}
}
