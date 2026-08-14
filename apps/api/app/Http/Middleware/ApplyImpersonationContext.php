<?php

namespace App\Http\Middleware;

use App\Models\ImpersonationSession;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Response;

final class ApplyImpersonationContext
{
    public function handle(Request $request, Closure $next): Response
    {
        $this->apply($request);

        return $next($request);
    }

    public function apply(Request $request): void
    {
        $actor = $request->user();
        $token = $actor instanceof User ? $actor->currentAccessToken() : null;

        if ($actor instanceof User && $token instanceof PersonalAccessToken) {
            $session = ImpersonationSession::query()->with('company')
                ->where('access_token_id', $token->getKey())->where('actor_id', $actor->getKey())
                ->where('status', 'active')->whereNull('ended_at')->latest('id')->first();

            if ($session?->company instanceof User) {
                $company = $session->company->withAccessToken($token);
                $request->attributes->set('real_user', $actor);
                $request->attributes->set('impersonation_session', $session);
                $request->setUserResolver(static fn (): User => $company);
            }
        }

    }
}
