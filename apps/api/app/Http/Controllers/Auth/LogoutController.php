<?php

namespace App\Http\Controllers\Auth;

use App\Actions\Auth\LogoutAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\AuthenticatedRequest;
use App\Models\ImpersonationSession;
use App\Models\User;
use Symfony\Component\HttpFoundation\Response;

final class LogoutController extends Controller
{
    public function __invoke(AuthenticatedRequest $request, LogoutAction $action): Response
    {
        $realUser = $request->attributes->get('real_user');
        $session = $request->attributes->get('impersonation_session');
        $action->execute(
            $realUser instanceof User ? $realUser : $request->authenticatedUser(),
            $session instanceof ImpersonationSession ? $session : null,
            $request->ip(),
            $request->userAgent(),
        );

        return response()->noContent();
    }
}
