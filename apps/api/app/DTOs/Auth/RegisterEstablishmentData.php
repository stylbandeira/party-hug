<?php

namespace App\DTOs\Auth;

final readonly class RegisterEstablishmentData
{
    public function __construct(
        public string $establishmentName,
        public string $responsibleName,
        public string $email,
        public string $phone,
        public string $password,
        public ?string $cpf = null,
        public ?string $cnpj = null,
    ) {}
}
