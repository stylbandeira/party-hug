<?php

namespace App\Http\Controllers\TicketType;

use App\Actions\TicketType\DeleteTicketTypeAction;
use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\TicketType;
use Illuminate\Http\Response;

final class DeleteTicketTypeController extends Controller
{
    public function __invoke(Event $event, TicketType $ticketType, DeleteTicketTypeAction $action): Response
    {
        $action->execute($ticketType);

        return response()->noContent();
    }
}
