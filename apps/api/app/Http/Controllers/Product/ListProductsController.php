<?php

namespace App\Http\Controllers\Product;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListProductsController extends Controller
{
    public function __invoke(): AnonymousResourceCollection
    {
        return ProductResource::collection(Product::query()->where('company_id', request()->user()->getAuthIdentifier())->orderBy('name')->paginate(min(request()->integer('per_page', 50), 100)));
    }
}
