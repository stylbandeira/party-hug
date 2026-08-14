<?php

namespace App\Http\Resources;

use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin User */
class UserResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var User $user */
        $user = $this->resource;
        $userType = $user->getAttribute('user_type');
        $status = $user->getAttribute('status');
        $createdAt = $user->getAttribute('created_at');
        $updatedAt = $user->getAttribute('updated_at');
        $company = $user->relationLoaded('company') ? $user->getRelation('company') : null;

        return [
            'id' => $user->getKey(),
            'name' => $user->name,
            'email' => $user->email,
            'user_type' => $userType instanceof UserType ? $userType->value : null,
            'cpf' => $user->cpf,
            'cnpj' => $user->cnpj,
            'phone' => $user->phone,
            'company_id' => $user->company_id,
            'company' => $this->whenLoaded('company', fn () => $company instanceof User
                ? ['id' => $company->getKey(), 'name' => $company->getAttribute('name')]
                : null),
            'status' => $status instanceof UserStatus ? $status->value : null,
            'created_at' => $createdAt instanceof CarbonInterface ? $createdAt->toISOString() : null,
            'updated_at' => $updatedAt instanceof CarbonInterface ? $updatedAt->toISOString() : null,
        ];
    }
}
