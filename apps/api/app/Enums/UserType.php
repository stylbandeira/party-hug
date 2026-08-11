<?php

namespace App\Enums;

enum UserType: string
{
    case Admin = 'admin';
    case Company = 'company';
    case Client = 'client';
}
