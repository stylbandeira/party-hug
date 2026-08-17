<?php

namespace App\Support;

use App\Enums\EventStatus;
use App\Models\Event;
use Carbon\CarbonInterface;

final class SellerEventSalesEligibility
{
    public static function allows(Event $event): bool
    {
        $startsAt = $event->getAttribute('starts_at');

        return $event->getAttribute('status') === EventStatus::Active
            && $startsAt instanceof CarbonInterface
            && $startsAt->isPast();
    }
}
