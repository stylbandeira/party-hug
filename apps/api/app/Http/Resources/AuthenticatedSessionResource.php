<?php

namespace App\Http\Resources;

use App\DTOs\Auth\AuthenticatedSessionData;
use App\Enums\UserType;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AuthenticatedSessionResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var AuthenticatedSessionData $session */
        $session = $this->resource;
        $userType = $session->user->getAttribute('user_type');

        return [
            'token' => $session->token,
            'token_type' => 'Bearer',
            'profile' => $userType instanceof UserType ? $userType->value : null,
            'permissions' => $session->permissions,
            'user' => new UserResource($session->user),
            'real_user' => new UserResource($session->user),
            'impersonation' => ['active' => false, 'company' => null, 'started_at' => null],
        ];
    }
}
