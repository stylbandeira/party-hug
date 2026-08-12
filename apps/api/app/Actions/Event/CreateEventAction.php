<?php

namespace App\Actions\Event;

use App\DTOs\Event\CreateEventData;
use App\Enums\EventStatus;
use App\Models\Event;
use Illuminate\Support\Facades\DB;

final class CreateEventAction
{
    public function execute(CreateEventData $data): Event
    {
        return DB::transaction(fn (): Event => Event::query()->create([
            'name' => trim($data->name),
            'starts_at' => $data->startsAt,
            'ends_at' => $data->endsAt,
            'payment_mode' => $data->paymentMode,
            'status' => EventStatus::Draft,
            'created_by' => $data->createdBy,
        ]));
    }
}
