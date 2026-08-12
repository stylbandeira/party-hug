<?php

namespace App\DTOs\ConsumptionCard;

final readonly class DebitCardConsumptionData
{
    /** @param list<DebitConsumptionItemData> $items */
    public function __construct(public array $items) {}
}
