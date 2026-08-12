<?php

namespace App\Http\Controllers\TicketBatch;

use App\Actions\TicketBatch\DeleteTicketBatchAction;
use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\TicketBatch;
use App\Models\TicketType;
use Illuminate\Http\Response;

final class DeleteTicketBatchController extends Controller
{
    public function __invoke(Event $event, TicketType $ticketType, TicketBatch $batch, DeleteTicketBatchAction $action): Response
    {
        $action->execute($batch);

        return response()->noContent();
    }
}
