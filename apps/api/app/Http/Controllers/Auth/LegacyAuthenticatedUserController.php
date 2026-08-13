<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\AuthenticatedRequest;
use App\Http\Resources\UserResource;

final class LegacyAuthenticatedUserController extends Controller
{
    public function __invoke(AuthenticatedRequest $request): UserResource
    {
        return new UserResource($request->authenticatedUser());
    }
}
