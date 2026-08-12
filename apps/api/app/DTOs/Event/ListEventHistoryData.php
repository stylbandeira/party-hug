<?php

namespace App\DTOs\Event;

use App\Enums\EventStatus;
use Carbon\CarbonImmutable;

final readonly class ListEventHistoryData
{
    public function __construct(
        public int $page,
        public int $perPage,
        public ?string $name = null,
        public ?CarbonImmutable $dateFrom = null,
        public ?CarbonImmutable $dateTo = null,
        public ?EventStatus $status = null,
    ) {}
}
