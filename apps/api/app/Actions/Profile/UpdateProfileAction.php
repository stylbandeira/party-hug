<?php

namespace App\Actions\Profile;

use App\DTOs\Profile\UpdateProfileData;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class UpdateProfileAction
{
    public function execute(User $user, UpdateProfileData $data): User
    {
        return DB::transaction(function () use ($user, $data): User {
            $user->update([
                'name' => trim($data->name),
                'email' => mb_strtolower(trim($data->email)),
                'cpf' => $data->cpf,
                'cnpj' => $data->cnpj,
                'phone' => $data->phone,
            ]);

            return $user->refresh();
        });
    }
}
