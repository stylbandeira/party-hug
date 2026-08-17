<?php

namespace App\DTOs\Operations;

final readonly class ListOperationalPaymentsData
{
    public function __construct(
        public ?string $dateFrom,
        public ?string $dateTo,
        public ?int $eventId,
        public ?int $sellerId,
        public ?string $status,
        public ?string $search,
        public int $page,
        public int $perPage,
    ) {}
}
