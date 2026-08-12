<?php

namespace App\Actions\Event;

use App\DTOs\Event\UpdateEventData;
use App\Models\Event;
use Illuminate\Support\Facades\DB;

final class UpdateEventAction
{
    public function execute(Event $event, UpdateEventData $data): Event
    {
        return DB::transaction(function () use ($event, $data): Event {
            $event->update([
                'name' => trim($data->name),
                'starts_at' => $data->startsAt,
                'ends_at' => $data->endsAt,
                'payment_mode' => $data->paymentMode,
            ]);

            return $event->refresh();
        });
    }
}
