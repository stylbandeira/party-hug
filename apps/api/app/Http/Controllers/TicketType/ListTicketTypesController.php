<?php

namespace App\Http\Controllers\TicketType;

use App\Actions\TicketType\ListTicketTypesAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\TicketTypeResource;
use App\Models\Event;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListTicketTypesController extends Controller
{
    public function __invoke(Event $event, ListTicketTypesAction $action): AnonymousResourceCollection
    {
        return TicketTypeResource::collection($action->execute($event));
    }
}
