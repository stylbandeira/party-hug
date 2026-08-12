<?php

namespace App\Http\Controllers\ConsumptionCard;

use App\Actions\ConsumptionCard\ListConsumptionCardsAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\ConsumptionCard\ListConsumptionCardsRequest;
use App\Http\Resources\ConsumptionCardResource;
use App\Models\Event;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListConsumptionCardsController extends Controller
{
    public function __invoke(Event $event, ListConsumptionCardsRequest $request, ListConsumptionCardsAction $action): AnonymousResourceCollection
    {
        return ConsumptionCardResource::collection($action->execute($event, $request->toDto()));
    }
}
