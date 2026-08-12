<?php

namespace App\Http\Controllers\ConsumptionCard;

use App\Actions\ConsumptionCard\ShowConsumptionCardAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\ConsumptionCardDetailsResource;
use App\Models\ConsumptionCard;

final class ShowConsumptionCardController extends Controller
{
    public function __invoke(ConsumptionCard $card, ShowConsumptionCardAction $action): ConsumptionCardDetailsResource
    {
        return new ConsumptionCardDetailsResource($action->execute($card));
    }
}
