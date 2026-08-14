<?php

namespace App\DTOs\Seller;

final readonly class CreateSellerOrderData
{
    /** @param list<CreateSellerOrderItemData> $items */
    public function __construct(public string $idempotencyKey, public array $items) {}
}
