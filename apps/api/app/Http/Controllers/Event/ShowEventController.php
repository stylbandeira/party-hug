<?php

namespace App\Http\Controllers\Event;

use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use App\Models\Event;

final class ShowEventController extends Controller
{
    public function __invoke(Event $event): EventResource
    {
        return new EventResource($event);
    }
}
