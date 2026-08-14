<?php

namespace App\Http\Controllers\Seller;

use App\Actions\Seller\CancelCheckoutSessionAction;
use App\Http\Controllers\Controller;
use App\Models\CheckoutSession;
use Illuminate\Http\Response;

final class CancelCheckoutSessionController extends Controller
{
    public function __invoke(CheckoutSession $checkoutSession, CancelCheckoutSessionAction $action): Response
    {
        $action->execute($checkoutSession, request()->user());

        return response()->noContent();
    }
}
