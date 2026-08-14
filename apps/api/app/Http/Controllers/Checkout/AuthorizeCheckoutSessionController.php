<?php

namespace App\Http\Controllers\Checkout;

use App\Actions\Checkout\AuthorizeCheckoutSessionAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Checkout\AuthorizeCheckoutSessionRequest;
use App\Http\Resources\CardConsumptionResource;
use App\Models\ConsumptionCard;

final class AuthorizeCheckoutSessionController extends Controller
{
    public function __invoke(string $token, AuthorizeCheckoutSessionRequest $request, AuthorizeCheckoutSessionAction $action): CardConsumptionResource
    {
        $card = ConsumptionCard::query()->findOrFail($request->cardId());

        return new CardConsumptionResource($action->execute($token, $card, $request->actor()));
    }
}
