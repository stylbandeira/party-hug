<?php

namespace App\Http\Controllers\TicketType;

use App\Actions\TicketType\UpdateTicketTypeAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\TicketType\SaveTicketTypeRequest;
use App\Http\Resources\TicketTypeResource;
use App\Models\Event;
use App\Models\TicketType;

final class UpdateTicketTypeController extends Controller
{
    public function __invoke(SaveTicketTypeRequest $request, Event $event, TicketType $ticketType, UpdateTicketTypeAction $action): TicketTypeResource
    {
        return new TicketTypeResource($action->execute($ticketType, $request->toDto()));
    }
}
