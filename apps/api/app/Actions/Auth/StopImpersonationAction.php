<?php

namespace App\Actions\Auth;

use App\Models\ImpersonationSession;
use Illuminate\Http\Request;

final class StopImpersonationAction
{
    public function execute(Request $request): void
    {
        $session = $request->attributes->get('impersonation_session');

        if ($session instanceof ImpersonationSession && $session->ended_at === null) {
            $session->update([
                'status' => 'ended',
                'ended_at' => now(),
                'end_ip' => $request->ip(),
                'end_user_agent' => $request->userAgent(),
            ]);
        }
    }
}
