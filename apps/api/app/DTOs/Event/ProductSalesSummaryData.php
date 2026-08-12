<?php

namespace App\DTOs\Event;

final readonly class ProductSalesSummaryData
{
    public function __construct(
        public int $productId,
        public string $productName,
        public int $quantity,
        public string $averageUnitPrice,
        public string $amount,
    ) {}
}
