<?php

namespace App\Http\Controllers\Product;

use App\Actions\Product\SyncProductsAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Product\SyncProductsRequest;
use Illuminate\Http\JsonResponse;
use RuntimeException;

final class SyncProductsController extends Controller
{
    public function __invoke(SyncProductsRequest $request, SyncProductsAction $action): JsonResponse
    {
        try {
            return response()->json(['data' => $action->execute(
                $request->string('url')->toString(),
                $request->string('source')->toString(),
                $request->input('token'),
                (int) $request->user()->getAuthIdentifier(),
            )]);
        } catch (RuntimeException $error) {
            return response()->json(['message' => $error->getMessage()], 422);
        }
    }
}
