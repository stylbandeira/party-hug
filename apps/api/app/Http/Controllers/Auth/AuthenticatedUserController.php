<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\AuthenticatedRequest;
use App\Http\Resources\AuthenticatedUserResource;

final class AuthenticatedUserController extends Controller
{
    public function __invoke(AuthenticatedRequest $request): AuthenticatedUserResource
    {
        return new AuthenticatedUserResource($request->authenticatedUser());
    }
}
