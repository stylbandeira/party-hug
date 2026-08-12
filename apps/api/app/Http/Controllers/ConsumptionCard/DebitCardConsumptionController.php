<?php

namespace App\Http\Controllers\ConsumptionCard;

use App\Actions\ConsumptionCard\DebitCardConsumptionAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\ConsumptionCard\DebitCardConsumptionRequest;
use App\Http\Resources\CardConsumptionResource;
use App\Models\ConsumptionCard;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

final class DebitCardConsumptionController extends Controller
{
    public function __invoke(DebitCardConsumptionRequest $request, ConsumptionCard $card, DebitCardConsumptionAction $action): JsonResponse
    {
        /** @var User $operator */
        $operator = $request->user();

        return (new CardConsumptionResource($action->execute($card, $request->toDto(), $operator)))
            ->response()->setStatusCode(Response::HTTP_CREATED);
    }
}
