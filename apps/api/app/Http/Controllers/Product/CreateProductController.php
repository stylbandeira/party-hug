<?php

namespace App\Http\Controllers\Product;

use App\Enums\ProductStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Product\SaveProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;

final class CreateProductController extends Controller
{
    public function __invoke(SaveProductRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['status'] ??= ProductStatus::Active;
        $data['source'] = 'manual';
        $data['company_id'] = $request->user()->getAuthIdentifier();

        return (new ProductResource(Product::query()->create($data)))->response()->setStatusCode(201);
    }
}
