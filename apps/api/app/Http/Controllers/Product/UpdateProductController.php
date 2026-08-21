<?php

namespace App\Http\Controllers\Product;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\SaveProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;

final class UpdateProductController extends Controller
{
    public function __invoke(SaveProductRequest $request, Product $product): ProductResource
    {
        abort_unless((int) $product->company_id === (int) $request->user()->getAuthIdentifier(), 404);
        $product->update($request->payload());

        return new ProductResource($product->refresh());
    }
}
