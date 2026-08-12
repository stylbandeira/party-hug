<?php

namespace App\DTOs\ConsumptionTransaction;

final readonly class ListConsumptionTransactionsData
{
    public function __construct(
        public int $page,
        public int $perPage,
    ) {}
}
