<?php

namespace App\Http\Controllers\Event;

use App\Actions\Event\UpdateEventAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Event\UpdateEventRequest;
use App\Http\Resources\EventResource;
use App\Models\Event;

final class UpdateEventController extends Controller
{
    public function __invoke(UpdateEventRequest $request, Event $event, UpdateEventAction $action): EventResource
    {
        return new EventResource($action->execute($event, $request->toDto()));
    }
}
