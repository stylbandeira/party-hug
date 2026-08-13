<?php

namespace App\DTOs\Profile;

final readonly class UpdateProfileData
{
    public function __construct(
        public string $name,
        public string $email,
        public ?string $cpf,
        public ?string $cnpj,
        public ?string $phone,
    ) {}
}
