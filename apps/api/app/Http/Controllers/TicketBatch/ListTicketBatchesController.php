<?php

namespace App\Http\Controllers\TicketBatch;

use App\Actions\TicketBatch\ListTicketBatchesAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\TicketBatchResource;
use App\Models\Event;
use App\Models\TicketType;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListTicketBatchesController extends Controller
{
    public function __invoke(Event $event, TicketType $ticketType, ListTicketBatchesAction $action): AnonymousResourceCollection
    {
        return TicketBatchResource::collection($action->execute($ticketType));
    }
}
