<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Http\Resources\ConsumptionCardResource;
use App\Models\ConsumptionCard;
use Illuminate\Http\Request;

final class FindSellerCardController extends Controller
{
    public function __invoke(Request $request): ConsumptionCardResource
    {
        $data = $request->validate(['code' => ['required', 'string', 'max:255'], 'event_id' => ['required', 'integer']]);
        $card = ConsumptionCard::query()->with(['user', 'event'])->where('event_id', $data['event_id'])
            ->where(fn ($query) => $query->where('code', $data['code'])->orWhere('qr_code', $data['code']))
            ->whereHas('event', fn ($query) => $query->where('created_by', $request->user()->company_id))->firstOrFail();

        return new ConsumptionCardResource($card);
    }
}
