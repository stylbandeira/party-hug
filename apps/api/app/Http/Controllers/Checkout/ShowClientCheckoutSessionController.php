<?php

namespace App\Http\Controllers\Checkout;

use App\Actions\Checkout\ShowClientCheckoutSessionAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\ClientCheckoutSessionResource;

final class ShowClientCheckoutSessionController extends Controller
{
    public function __invoke(string $token, ShowClientCheckoutSessionAction $action): ClientCheckoutSessionResource
    {
        return new ClientCheckoutSessionResource($action->execute($token));
    }
}
