<?php

namespace App\DTOs\ConsumptionCard;

final readonly class DebitConsumptionItemData
{
    public function __construct(
        public int $eventProductId,
        public int $quantity,
    ) {}
}
