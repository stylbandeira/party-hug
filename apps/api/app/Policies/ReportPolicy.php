<?php

namespace App\Policies;

use App\Models\User;
use App\Policies\Concerns\ChecksUserProfile;

final class ReportPolicy
{
    use ChecksUserProfile;

    public function viewAny(User $user): bool
    {
        return $this->isAdmin($user);
    }
}
