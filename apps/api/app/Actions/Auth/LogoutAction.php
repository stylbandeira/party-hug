<?php

namespace App\Actions\Auth;

use App\Models\ImpersonationSession;
use App\Models\User;

final class LogoutAction
{
    public function execute(
        User $user,
        ?ImpersonationSession $session = null,
        ?string $ip = null,
        ?string $userAgent = null,
    ): void {
        if ($session instanceof ImpersonationSession && $session->ended_at === null) {
            $session->update([
                'status' => 'ended',
                'ended_at' => now(),
                'end_ip' => $ip,
                'end_user_agent' => $userAgent,
            ]);
        }

        $user->currentAccessToken()->delete();
    }
}
