<?php

namespace App\DTOs\Event;

use App\Enums\EventPaymentMode;
use Carbon\CarbonImmutable;

final readonly class CreateEventData
{
    public function __construct(
        public string $name,
        public CarbonImmutable $startsAt,
        public CarbonImmutable $endsAt,
        public EventPaymentMode $paymentMode,
        public int $createdBy,
    ) {}
}
