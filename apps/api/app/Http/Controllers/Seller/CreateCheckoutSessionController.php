<?php

namespace App\Http\Controllers\Seller;

use App\Actions\Seller\CreateCheckoutSessionAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\CheckoutSessionResource;
use App\Models\SellerOrder;
use Illuminate\Http\JsonResponse;

final class CreateCheckoutSessionController extends Controller
{
    public function __invoke(SellerOrder $sellerOrder, CreateCheckoutSessionAction $action): JsonResponse
    {
        [$session, $token] = $action->execute($sellerOrder, request()->user());
        $session->setRelation('order', $sellerOrder);

        return (new CheckoutSessionResource($session, $token))->response();
    }
}
