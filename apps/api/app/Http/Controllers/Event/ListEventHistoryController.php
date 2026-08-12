<?php

namespace App\Http\Controllers\Event;

use App\Actions\Event\ListEventHistoryAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Event\ListEventHistoryRequest;
use App\Http\Resources\EventResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListEventHistoryController extends Controller
{
    public function __invoke(ListEventHistoryRequest $request, ListEventHistoryAction $action): AnonymousResourceCollection
    {
        return EventResource::collection($action->execute($request->toDto()));
    }
}
