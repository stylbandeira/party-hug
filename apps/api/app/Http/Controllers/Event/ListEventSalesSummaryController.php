<?php

namespace App\Http\Controllers\Event;

use App\Actions\Event\ListEventSalesSummaryAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\ProductSalesSummaryResource;
use App\Models\Event;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListEventSalesSummaryController extends Controller
{
    public function __invoke(Event $event, ListEventSalesSummaryAction $action): AnonymousResourceCollection
    {
        return ProductSalesSummaryResource::collection($action->execute($event));
    }
}
