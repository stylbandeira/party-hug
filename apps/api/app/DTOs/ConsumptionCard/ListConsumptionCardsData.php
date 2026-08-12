<?php

namespace App\DTOs\ConsumptionCard;

final readonly class ListConsumptionCardsData
{
    public function __construct(
        public int $page,
        public int $perPage,
        public ?string $search,
        public ?string $name,
        public ?string $cpf,
        public ?string $rg,
        public ?string $code,
        public ?string $qrCode,
    ) {}
}
