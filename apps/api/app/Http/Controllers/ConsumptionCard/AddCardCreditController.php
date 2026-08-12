<?php

namespace App\Http\Controllers\ConsumptionCard;

use App\Actions\ConsumptionCard\AddCardCreditAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\ConsumptionCard\AddCardCreditRequest;
use App\Http\Resources\ConsumptionCardDetailsResource;
use App\Models\ConsumptionCard;
use App\Models\User;

final class AddCardCreditController extends Controller
{
    public function __invoke(AddCardCreditRequest $request, ConsumptionCard $card, AddCardCreditAction $action): ConsumptionCardDetailsResource
    {
        /** @var User $operator */
        $operator = $request->user();

        return new ConsumptionCardDetailsResource($action->execute($card, $request->toDto(), $operator));
    }
}
