<?php

namespace App\Actions\TicketType;

use App\Models\Event;
use App\Models\TicketType;
use Illuminate\Database\Eloquent\Collection;

final class ListTicketTypesAction
{
    /** @return Collection<int, TicketType> */
    public function execute(Event $event): Collection
    {
        return $event->ticketTypes()->orderBy('name')->get();
    }
}
