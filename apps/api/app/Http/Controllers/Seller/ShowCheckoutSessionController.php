<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Http\Resources\CheckoutSessionResource;
use App\Models\CheckoutSession;
use App\Models\SellerOrder;

final class ShowCheckoutSessionController extends Controller
{
    public function __invoke(CheckoutSession $checkoutSession): CheckoutSessionResource
    {
        $checkoutSession->load(['order', 'transaction']);
        $order = $checkoutSession->getRelation('order');
        abort_unless($order instanceof SellerOrder && (int) $order->getAttribute('seller_id') === (int) request()->user()->getKey(), 404);

        return new CheckoutSessionResource($checkoutSession);
    }
}
