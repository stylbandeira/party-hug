<?php

namespace App\Actions\Auth;

use App\Models\ImpersonationSession;
use App\Models\User;

final class LogoutAction
{
    public function execute(User $user, ?ImpersonationSession $session = null): void
    {
        if ($session instanceof ImpersonationSession && $session->ended_at === null) {
            $session->update(['status' => 'ended', 'ended_at' => now()]);
        }

        $user->currentAccessToken()->delete();
    }
}
