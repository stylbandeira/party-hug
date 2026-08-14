<?php

namespace App\Policies;

use App\Models\CardTransaction;
use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\User;
use App\Policies\Concerns\ChecksUserProfile;

final class TransactionPolicy
{
    use ChecksUserProfile;

    public function viewAny(User $user, ConsumptionCard $card): bool
    {
        return $this->isAdmin($user) || $card->user_id === $user->getKey();
    }

    public function view(User $user, ConsumptionTransaction|CardTransaction $transaction): bool
    {
        return $this->isAdmin($user) || $transaction->card()->where('user_id', $user->getKey())->exists();
    }

    public function create(User $user): bool
    {
        return $this->isAdmin($user);
    }
}
