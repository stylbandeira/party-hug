<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Http\Requests\Seller\FindSellerCardRequest;
use App\Http\Resources\ConsumptionCardResource;
use App\Models\ConsumptionCard;

final class FindSellerCardController extends Controller
{
    public function __invoke(FindSellerCardRequest $request): ConsumptionCardResource
    {
        $data = $request->payload();
        $card = ConsumptionCard::query()->with(['user', 'event'])->where('event_id', $data['event_id'])
            ->where(fn ($query) => $query->where('code', $data['code'])->orWhere('qr_code', $data['code']))
            ->whereHas('event', fn ($query) => $query->where('created_by', $request->user()->company_id))->firstOrFail();

        return new ConsumptionCardResource($card);
    }
}
