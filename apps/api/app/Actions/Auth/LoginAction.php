<?php

namespace App\Actions\Auth;

use App\Authorization\WebPermissions;
use App\DTOs\Auth\AuthenticatedSessionData;
use App\DTOs\Auth\LoginData;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;

final class LoginAction
{
    /**
     * @throws AuthenticationException
     */
    public function execute(LoginData $data): AuthenticatedSessionData
    {
        $user = User::query()->where('email', mb_strtolower(trim($data->email)))->first();

        if (! $user) {
            throw new AuthenticationException('Invalid credentials.');
        }

        $status = $user->getAttribute('status');

        if (! $status instanceof UserStatus || $status !== UserStatus::Active || ! Hash::check($data->password, $user->password)) {
            throw new AuthenticationException('Invalid credentials.');
        }

        if (! Gate::forUser($user)->allows('access-web')) {
            throw new AuthenticationException('Invalid credentials.');
        }

        $userType = $user->getAttribute('user_type');
        $permissions = WebPermissions::for($userType);

        return new AuthenticatedSessionData(
            user: $user,
            token: $user->createToken('party-hug-web', $permissions)->plainTextToken,
            permissions: $permissions,
        );
    }
}
