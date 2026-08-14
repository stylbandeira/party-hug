<?php

namespace App\Http\Resources;

use App\Authorization\WebPermissions;
use App\Enums\UserType;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin User */
class AuthenticatedUserResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var User $user */
        $user = $this->resource;
        $userType = $user->getAttribute('user_type');
        abort_unless($userType instanceof UserType, 500, 'Invalid user type.');

        return [
            'user' => new UserResource($user),
            'user_type' => $userType->value,
            'permissions' => WebPermissions::for($userType),
            'profile' => $this->profileData($user, $userType),
        ];
    }

    /** @return array<string, string|null> */
    private function profileData(User $user, UserType $userType): array
    {
        return match ($userType) {
            UserType::Admin, UserType::Seller, UserType::Client => [
                'cpf' => $user->cpf,
                'phone' => $user->phone,
            ],
            UserType::Company => [
                'cpf' => $user->cpf,
                'cnpj' => $user->cnpj,
                'phone' => $user->phone,
            ],
        };
    }
}
