<?php

namespace App\Http\Controllers\TicketType;

use App\Actions\TicketType\CreateTicketTypeAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\TicketType\SaveTicketTypeRequest;
use App\Http\Resources\TicketTypeResource;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

final class CreateTicketTypeController extends Controller
{
    public function __invoke(SaveTicketTypeRequest $request, Event $event, CreateTicketTypeAction $action): JsonResponse
    {
        return (new TicketTypeResource($action->execute($event, $request->toDto())))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }
}
