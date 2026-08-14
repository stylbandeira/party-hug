<?php

namespace App\Actions\Auth;

use App\DTOs\Auth\AuthenticatedSessionData;
use App\DTOs\Auth\SellerLoginData;
use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\Hash;

final class SellerLoginAction
{
    /** @throws AuthenticationException|AuthorizationException */
    public function execute(SellerLoginData $data): AuthenticatedSessionData
    {
        $user = User::query()->where('email', mb_strtolower(trim($data->email)))->first();

        if (! $user) {
            throw new AuthenticationException('Invalid credentials.');
        }

        $status = $user->getAttribute('status');
        if (! $status instanceof UserStatus || $status !== UserStatus::Active || ! Hash::check($data->password, $user->password)) {
            throw new AuthenticationException('Invalid credentials.');
        }

        if ($user->getAttribute('user_type') !== UserType::Seller) {
            throw new AuthorizationException('Only seller profiles can access this application.');
        }

        $permissions = ['sales.create', 'events.view'];
        $tokenName = 'party-hug-seller:'.mb_substr(trim($data->deviceName), 0, 80);

        return new AuthenticatedSessionData(
            user: $user->load('company'),
            token: $user->createToken($tokenName, $permissions)->plainTextToken,
            permissions: $permissions,
        );
    }
}
