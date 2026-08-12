<?php

namespace App\Http\Controllers\ConsumptionTransaction;

use App\Actions\ConsumptionTransaction\ListConsumptionTransactionsAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\ConsumptionTransaction\ListConsumptionTransactionsRequest;
use App\Http\Resources\ConsumptionTransactionResource;
use App\Models\ConsumptionCard;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListConsumptionTransactionsController extends Controller
{
    public function __invoke(ConsumptionCard $card, ListConsumptionTransactionsRequest $request, ListConsumptionTransactionsAction $action): AnonymousResourceCollection
    {
        return ConsumptionTransactionResource::collection($action->execute($card, $request->toDto()));
    }
}
