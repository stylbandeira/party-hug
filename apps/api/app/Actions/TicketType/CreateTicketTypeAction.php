<?php

namespace App\Actions\TicketType;

use App\DTOs\TicketType\SaveTicketTypeData;
use App\Models\Event;
use App\Models\TicketType;
use Illuminate\Support\Facades\DB;

final class CreateTicketTypeAction
{
    public function execute(Event $event, SaveTicketTypeData $data): TicketType
    {
        return DB::transaction(fn (): TicketType => $event->ticketTypes()->create([
            'name' => trim($data->name),
        ]));
    }
}
