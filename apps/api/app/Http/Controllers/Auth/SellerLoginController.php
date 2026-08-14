<?php

namespace App\Http\Controllers\Auth;

use App\Actions\Auth\SellerLoginAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\SellerLoginRequest;
use App\Http\Resources\AuthenticatedSessionResource;

final class SellerLoginController extends Controller
{
    public function __invoke(SellerLoginRequest $request, SellerLoginAction $action): AuthenticatedSessionResource
    {
        $data = $request->validated();

        return new AuthenticatedSessionResource($action->execute(
            $data['email'],
            $data['password'],
            $data['device_name'],
        ));
    }
}
