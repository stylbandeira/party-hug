<?php

namespace App\DTOs\ConsumptionCard;

final readonly class AddCardCreditData
{
    public function __construct(
        public string $amount,
        public ?string $description,
    ) {}
}
