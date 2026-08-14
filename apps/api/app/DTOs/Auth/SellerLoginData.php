<?php

namespace App\DTOs\Auth;

final readonly class SellerLoginData
{
    public function __construct(
        public string $email,
        public string $password,
        public string $deviceName,
    ) {}
}
