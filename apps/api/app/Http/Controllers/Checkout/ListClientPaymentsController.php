<?php

namespace App\Http\Controllers\Checkout;

use App\Http\Controllers\Controller;
use App\Http\Resources\ClientPaymentHistoryResource;
use App\Models\ConsumptionTransaction;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListClientPaymentsController extends Controller
{
    public function __invoke(Request $request): AnonymousResourceCollection
    {
        $payments = ConsumptionTransaction::query()
            ->with(['card.event', 'items.eventProduct.product'])
            ->where('client_id', $request->user()->getKey())
            ->latest('occurred_at')
            ->get();

        return ClientPaymentHistoryResource::collection($payments);
    }
}
