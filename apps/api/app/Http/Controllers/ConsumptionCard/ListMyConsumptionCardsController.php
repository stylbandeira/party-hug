<?php

namespace App\Http\Controllers\ConsumptionCard;

use App\Http\Controllers\Controller;
use App\Http\Resources\ClientConsumptionCardResource;
use App\Models\ConsumptionCard;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListMyConsumptionCardsController extends Controller
{
    public function __invoke(Request $request): AnonymousResourceCollection
    {
        return ClientConsumptionCardResource::collection(ConsumptionCard::query()
            ->with(['event', 'user'])->where('user_id', $request->user()->getKey())->latest()->get());
    }
}
