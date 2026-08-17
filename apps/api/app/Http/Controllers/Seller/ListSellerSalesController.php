<?php

namespace App\Http\Controllers\Seller;

use App\Enums\SellerOrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\SellerOrderResource;
use App\Models\SellerOrder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListSellerSalesController extends Controller
{
    public function __invoke(Request $request): AnonymousResourceCollection
    {
        return SellerOrderResource::collection(
            SellerOrder::query()
                ->with('items')
                ->where('seller_id', $request->user()->getKey())
                ->where('status', SellerOrderStatus::Paid->value)
                ->latest('updated_at')
                ->limit(50)
                ->get(),
        );
    }
}
