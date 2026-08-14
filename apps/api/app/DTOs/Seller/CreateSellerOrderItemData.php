<?php

namespace App\DTOs\Seller;

final readonly class CreateSellerOrderItemData
{
    public function __construct(public int $eventProductId, public int $quantity, public string $expectedUnitPrice) {}
}
