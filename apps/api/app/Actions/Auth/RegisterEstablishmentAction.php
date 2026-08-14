<?php

namespace App\Actions\Auth;

use App\DTOs\Auth\RegisterEstablishmentData;
use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class RegisterEstablishmentAction
{
    public function execute(RegisterEstablishmentData $data): User
    {
        return DB::transaction(fn (): User => User::query()->create([
            'name' => trim($data->establishmentName),
            'responsible_name' => trim($data->responsibleName),
            'email' => $data->email,
            'phone' => $data->phone,
            'cpf' => $data->cpf,
            'cnpj' => $data->cnpj,
            'password' => $data->password,
            'user_type' => UserType::Company,
            // Self-service establishments are active while manual approval is disabled.
            'status' => UserStatus::Active,
        ]));
    }
}
