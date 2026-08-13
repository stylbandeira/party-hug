<?php

namespace App\Http\Controllers\Profile;

use App\Actions\Profile\UpdateProfileAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Resources\AuthenticatedUserResource;
use App\Models\User;

final class UpdateProfileController extends Controller
{
    public function __invoke(UpdateProfileRequest $request, UpdateProfileAction $action): AuthenticatedUserResource
    {
        /** @var User $user */
        $user = $request->user();

        return new AuthenticatedUserResource($action->execute($user, $request->toDto()));
    }
}
