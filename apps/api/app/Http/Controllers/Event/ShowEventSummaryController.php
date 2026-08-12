<?php

namespace App\Http\Controllers\Event;

use App\Actions\Event\ShowEventSummaryAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\EventSummaryResource;
use App\Models\Event;

final class ShowEventSummaryController extends Controller
{
    public function __invoke(Event $event, ShowEventSummaryAction $action): EventSummaryResource
    {
        return new EventSummaryResource($action->execute($event));
    }
}
