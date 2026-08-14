<?php

namespace App\DTOs\Seller;

final readonly class InviteSellerData
{
    public function __construct(public string $email) {}
}
