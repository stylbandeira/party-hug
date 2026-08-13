<?php

namespace App\Policies;

use App\Models\TicketBatch;
use App\Models\TicketType;
use App\Models\User;
use App\Policies\Concerns\ChecksUserProfile;

final class TicketPolicy
{
    use ChecksUserProfile;

    public function viewAny(User $user): bool
    {
        return $this->isAdmin($user);
    }

    public function view(User $user, TicketType|TicketBatch $ticket): bool
    {
        return $this->isAdmin($user);
    }

    public function create(User $user): bool
    {
        return $this->isAdmin($user);
    }

    public function update(User $user, TicketType|TicketBatch $ticket): bool
    {
        return $this->isAdmin($user);
    }

    public function delete(User $user, TicketType|TicketBatch $ticket): bool
    {
        return $this->isAdmin($user);
    }
}
