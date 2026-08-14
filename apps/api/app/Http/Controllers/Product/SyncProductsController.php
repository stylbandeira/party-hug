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
        $payload = $request->payload();

        try {
            return response()->json(['data' => $action->execute(
                $payload['url'],
                $payload['source'],
                $payload['token'],
                (int) $request->user()->getAuthIdentifier(),
            )]);
        } catch (RuntimeException $error) {
            return response()->json(['message' => $error->getMessage()], 422);
        }
    }
}
