<?php

namespace App\DTOs\Event;

use App\Enums\EventPaymentMode;
use Carbon\CarbonImmutable;

final readonly class UpdateEventData
{
    public function __construct(
        public string $name,
        public CarbonImmutable $startsAt,
        public CarbonImmutable $endsAt,
        public EventPaymentMode $paymentMode,
    ) {}
}
