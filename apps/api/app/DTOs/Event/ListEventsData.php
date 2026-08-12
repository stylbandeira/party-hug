<?php

namespace App\DTOs\Event;

use App\Enums\EventStatus;
use Carbon\CarbonImmutable;

final readonly class ListEventsData
{
    public function __construct(
        public int $page,
        public int $perPage,
        public ?EventStatus $status = null,
        public ?CarbonImmutable $date = null,
        public ?string $search = null,
    ) {}
}
