<?php

namespace App\Http\Controllers\Seller;

use App\Enums\ProductStatus;
use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\JsonResponse;

final class ListSellerEventProductsController extends Controller
{
    public function __invoke(Event $event): JsonResponse
    {
        abort_unless((int) $event->created_by === (int) request()->user()->company_id, 404);
        $products = $event->eventProducts()->with('product')->where('is_available', true)->get()
            ->filter(fn ($item) => $item->product->getAttribute('status') === ProductStatus::Active)
            ->map(fn ($item) => ['id' => $item->getKey(), 'name' => $item->product->name, 'description' => $item->product->description, 'price' => $item->effectivePrice()])->values();

        return response()->json(['data' => $products]);
    }
}
