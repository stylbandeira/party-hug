<?php

namespace App\Http\Controllers\Product;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\ListProductsRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListProductsController extends Controller
{
    public function __invoke(ListProductsRequest $request): AnonymousResourceCollection
    {
        return ProductResource::collection(Product::query()
            ->where('company_id', $request->user()->getAuthIdentifier())
            ->orderBy('category_order')
            ->orderBy('category')
            ->orderBy('name')
            ->paginate($request->perPage()));
    }
}
