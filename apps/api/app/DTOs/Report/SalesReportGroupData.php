<?php

namespace App\DTOs\Report;

final readonly class SalesReportGroupData
{
    public function __construct(
        public int|string $id,
        public string $label,
        public int $quantity,
        public string $amount,
    ) {}
}
