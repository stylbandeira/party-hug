<?php

namespace App\DTOs\Report;

use Illuminate\Support\Collection;

final readonly class SalesReportData
{
    /**
     * @param  Collection<int, SalesReportGroupData>  $byProduct
     * @param  Collection<int, SalesReportGroupData>  $byPeriod
     * @param  Collection<int, SalesReportGroupData>  $byCard
     * @param  Collection<int, SalesReportGroupData>  $byEvent
     */
    public function __construct(
        public Collection $byProduct,
        public Collection $byPeriod,
        public Collection $byCard,
        public Collection $byEvent,
        public int $totalQuantity,
        public string $totalAmount,
    ) {}
}
