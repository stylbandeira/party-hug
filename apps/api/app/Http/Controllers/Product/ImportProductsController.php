<?php

namespace App\Http\Controllers\Product;

use App\Actions\Product\ImportProductsAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Product\ImportProductsRequest;
use Illuminate\Http\JsonResponse;

final class ImportProductsController extends Controller
{
    public function __invoke(ImportProductsRequest $request, ImportProductsAction $action): JsonResponse
    {
        return response()->json(['data' => $action->execute($request->file('file'), (int) $request->user()->getAuthIdentifier())]);
    }
}
