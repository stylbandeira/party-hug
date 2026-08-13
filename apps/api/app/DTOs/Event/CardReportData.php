<?php

namespace App\DTOs\Event;

final readonly class CardReportData
{
    public function __construct(
        public int $cardId,
        public string $cardCode,
        public int $clientId,
        public string $clientName,
        public ?string $clientCpf,
        public string $creditReceived,
        public string $consumed,
        public string $amountPaid,
        public string $balance,
    ) {}
}
