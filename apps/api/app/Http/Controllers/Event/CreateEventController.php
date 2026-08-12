<?php

namespace App\Http\Controllers\Event;

use App\Actions\Event\CreateEventAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Event\CreateEventRequest;
use App\Http\Resources\EventResource;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

final class CreateEventController extends Controller
{
    public function __invoke(CreateEventRequest $request, CreateEventAction $action): JsonResponse
    {
        $event = $action->execute($request->toDto());

        return (new EventResource($event))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }
}
