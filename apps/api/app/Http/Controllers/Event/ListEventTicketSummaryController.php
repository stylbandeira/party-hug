<?php

namespace App\Http\Controllers\Event;

use App\Actions\Event\ListEventTicketSummaryAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\TicketSalesSummaryResource;
use App\Models\Event;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListEventTicketSummaryController extends Controller
{
    public function __invoke(Event $event, ListEventTicketSummaryAction $action): AnonymousResourceCollection
    {
        return TicketSalesSummaryResource::collection($action->execute($event));
    }
}
