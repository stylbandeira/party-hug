<?php

namespace App\Actions\Auth;

use App\DTOs\Auth\AuthenticatedSessionData;
use App\DTOs\Auth\LoginData;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Auth\AuthenticationException;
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

        return new AuthenticatedSessionData(
            user: $user,
            token: $user->createToken('party-hug-client')->plainTextToken,
        );
    }
}
