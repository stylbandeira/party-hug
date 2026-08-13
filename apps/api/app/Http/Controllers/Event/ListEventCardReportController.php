<?php

namespace App\Http\Controllers\Event;

use App\Actions\Event\ListEventCardReportAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\CardReportResource;
use App\Models\Event;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListEventCardReportController extends Controller
{
    public function __invoke(Event $event, ListEventCardReportAction $action): AnonymousResourceCollection
    {
        return CardReportResource::collection($action->execute($event));
    }
}
