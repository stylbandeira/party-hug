<?php

namespace App\DTOs\TicketType;

final readonly class SaveTicketTypeData
{
    public function __construct(public string $name) {}
}
