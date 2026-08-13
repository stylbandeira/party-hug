<?php

namespace App\DTOs\Report;

use Carbon\CarbonImmutable;

final readonly class SalesReportFiltersData
{
    public function __construct(
        public ?CarbonImmutable $dateFrom = null,
        public ?CarbonImmutable $dateTo = null,
        public ?int $eventId = null,
        public ?int $cardId = null,
    ) {}
}
