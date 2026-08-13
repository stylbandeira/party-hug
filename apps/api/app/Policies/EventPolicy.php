<?php

namespace App\Policies;

use App\Models\Event;
use App\Models\User;
use App\Policies\Concerns\ChecksUserProfile;

final class EventPolicy
{
    use ChecksUserProfile;

    public function viewAny(User $user): bool
    {
        return $this->isAdmin($user);
    }

    public function view(User $user, Event $event): bool
    {
        return $this->isAdmin($user);
    }

    public function create(User $user): bool
    {
        return $this->isAdmin($user);
    }

    public function update(User $user, Event $event): bool
    {
        return $this->isAdmin($user);
    }

    public function delete(User $user, Event $event): bool
    {
        return $this->isAdmin($user);
    }
}
