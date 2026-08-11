<?php

namespace App\Actions\Auth;

use App\DTOs\Auth\RegisterUserData;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class RegisterUserAction
{
    public function execute(RegisterUserData $data): User
    {
        return DB::transaction(fn (): User => User::query()->create([
            'name' => trim($data->name),
            'email' => mb_strtolower(trim($data->email)),
            'password' => $data->password,
            'user_type' => $data->userType,
            'cpf' => $data->cpf,
            'cnpj' => $data->cnpj,
            'phone' => $data->phone,
            'status' => UserStatus::Active,
        ]));
    }
}
