<?php

namespace App\Http\Controllers\TicketBatch;

use App\Actions\TicketBatch\UpdateTicketBatchAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\TicketBatch\SaveTicketBatchRequest;
use App\Http\Resources\TicketBatchResource;
use App\Models\Event;
use App\Models\TicketBatch;
use App\Models\TicketType;

final class UpdateTicketBatchController extends Controller
{
    public function __invoke(SaveTicketBatchRequest $request, Event $event, TicketType $ticketType, TicketBatch $batch, UpdateTicketBatchAction $action): TicketBatchResource
    {
        return new TicketBatchResource($action->execute($batch, $request->toDto()));
    }
}
