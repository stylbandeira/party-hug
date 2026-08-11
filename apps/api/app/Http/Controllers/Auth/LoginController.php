<?php

namespace App\Http\Controllers\Auth;

use App\Actions\Auth\LoginAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\AuthenticatedSessionResource;

final class LoginController extends Controller
{
    public function __invoke(LoginRequest $request, LoginAction $action): AuthenticatedSessionResource
    {
        $session = $action->execute($request->toDto());

        return new AuthenticatedSessionResource($session);
    }
}
