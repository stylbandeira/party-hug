<?php

namespace App\Enums;

enum UserType: string
{
    case Admin = 'admin';
    case Company = 'company';
    case Seller = 'seller';
    case Client = 'client';
}
