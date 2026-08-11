<?php

namespace App\DTOs\Auth;

use App\Enums\UserType;

final readonly class RegisterUserData
{
    public function __construct(
        public string $name,
        public string $email,
        public string $password,
        public UserType $userType,
        public ?string $cpf = null,
        public ?string $cnpj = null,
        public ?string $phone = null,
    ) {}
}
