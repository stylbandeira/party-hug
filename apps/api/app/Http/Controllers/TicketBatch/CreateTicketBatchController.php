<?php

namespace App\Http\Controllers\TicketBatch;

use App\Actions\TicketBatch\CreateTicketBatchAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\TicketBatch\SaveTicketBatchRequest;
use App\Http\Resources\TicketBatchResource;
use App\Models\Event;
use App\Models\TicketType;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

final class CreateTicketBatchController extends Controller
{
    public function __invoke(SaveTicketBatchRequest $request, Event $event, TicketType $ticketType, CreateTicketBatchAction $action): JsonResponse
    {
        return (new TicketBatchResource($action->execute($event, $ticketType, $request->toDto())))
            ->response()->setStatusCode(Response::HTTP_CREATED);
    }
}
