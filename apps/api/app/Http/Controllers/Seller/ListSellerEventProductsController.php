<?php

namespace App\Http\Controllers\Seller;

use App\Enums\ProductStatus;
use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventProduct;
use App\Support\SellerEventSalesEligibility;
use Illuminate\Http\JsonResponse;

final class ListSellerEventProductsController extends Controller
{
    public function __invoke(Event $event): JsonResponse
    {
        $seller = request()->user();
        $authorized = $event->assignedSellers()
            ->where('users.id', $seller->getKey())
            ->wherePivot('is_active', true)
            ->exists();
        abort_unless($authorized, 404);
        abort_unless(SellerEventSalesEligibility::allows($event), 409, 'O evento não está disponível para novas vendas.');
        $products = $event->eventProducts()->with('product')->get()
            ->filter(fn (EventProduct $item): bool => $item->product->getAttribute('status') === ProductStatus::Active
                && (int) $item->product->getAttribute('company_id') === (int) $event->getAttribute('created_by'))
            ->map(fn (EventProduct $item): array => [
                'id' => $item->getKey(),
                'name' => $item->product->getAttribute('name'),
                'description' => $item->product->getAttribute('description'),
                'category' => $item->product->getAttribute('category'),
                'category_order' => $item->product->getAttribute('category_order'),
                'image_url' => null,
                'price' => $item->effectivePrice(),
                'available' => (bool) $item->getAttribute('is_available'),
            ])->sortBy([['category_order', 'asc'], ['category', 'asc'], ['name', 'asc']])->values();

        return response()->json(['data' => $products]);
    }
}
