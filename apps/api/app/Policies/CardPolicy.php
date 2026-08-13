<?php

namespace App\Policies;

use App\Models\ConsumptionCard;
use App\Models\User;
use App\Policies\Concerns\ChecksUserProfile;

final class CardPolicy
{
    use ChecksUserProfile;

    public function viewAny(User $user): bool
    {
        return $this->isAdmin($user);
    }

    public function view(User $user, ConsumptionCard $card): bool
    {
        return $this->isAdmin($user) || $card->user_id === $user->getKey();
    }

    public function create(User $user): bool
    {
        return $this->isAdmin($user);
    }

    public function update(User $user, ConsumptionCard $card): bool
    {
        return $this->isAdmin($user);
    }

    public function delete(User $user, ConsumptionCard $card): bool
    {
        return $this->isAdmin($user);
    }
}
