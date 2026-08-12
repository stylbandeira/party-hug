<?php

namespace App\DTOs\ConsumptionCard;

final readonly class CardFinancialState
{
    public function __construct(
        public string $availableBalance,
        public string $amountConsumed,
        public string $amountDue,
    ) {}
}
