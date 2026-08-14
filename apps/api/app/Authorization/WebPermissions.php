<?php

namespace App\Authorization;

use App\Enums\UserType;

final class WebPermissions
{
    /** @return list<string> */
    public static function for(UserType $profile): array
    {
        return match ($profile) {
            UserType::Admin => [
                'companies.manage',
                'sellers.manage',
                'profile.manage',
            ],
            UserType::Company => [
                'events.manage',
                'products.manage',
                'reports.view',
                'profile.manage',
            ],
            default => [],
        };
    }
}
