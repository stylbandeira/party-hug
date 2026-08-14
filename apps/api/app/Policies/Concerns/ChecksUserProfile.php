<?php

namespace App\Policies\Concerns;

use App\Enums\UserType;
use App\Models\User;

trait ChecksUserProfile
{
    private function isAdmin(User $user): bool
    {
        return $user->getAttribute('user_type') === UserType::Admin;
    }
}
