<?php

namespace App\Http\Controllers\Event;

use App\Actions\Event\ListEventsAction;
use App\Enums\UserType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Event\ListEventsRequest;
use App\Http\Resources\EventResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListEventsController extends Controller
{
    public function __invoke(ListEventsRequest $request, ListEventsAction $action): AnonymousResourceCollection
    {
        $user = $request->user();
        $companyId = $user->getAttribute('user_type') === UserType::Company
            ? (int) $user->getAuthIdentifier()
            : null;

        return EventResource::collection($action->execute($request->toDto(), $companyId));
    }
}
