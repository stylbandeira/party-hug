<?php

namespace App\Http\Controllers\Seller;

use App\Actions\Seller\CreatePendingSellerOrderAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Seller\CreateSellerOrderRequest;
use App\Http\Resources\SellerOrderResource;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

final class CreateSellerOrderController extends Controller
{
    public function __invoke(
        CreateSellerOrderRequest $request,
        Event $event,
        CreatePendingSellerOrderAction $action,
    ): JsonResponse {
        [$order, $created] = $action->execute($event, $request->actor(), $request->toDto());

        return (new SellerOrderResource($order))
            ->response()
            ->setStatusCode($created ? Response::HTTP_CREATED : Response::HTTP_OK);
    }
}
