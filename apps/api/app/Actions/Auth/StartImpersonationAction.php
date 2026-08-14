<?php

namespace App\Actions\Auth;

use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Models\ImpersonationSession;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

final class StartImpersonationAction
{
    public function execute(Request $request, int $companyId): ImpersonationSession
    {
        $actor = $request->user();
        $company = User::query()->find($companyId);
        $token = $actor instanceof User ? $actor->currentAccessToken() : null;
        $allowed = $actor instanceof User
            && Gate::forUser($actor)->allows('start-impersonation')
            && $company?->user_type === UserType::Company
            && $company->status === UserStatus::Active
            && $token !== null;

        if (! $allowed) {
            if ($actor instanceof User) {
                ImpersonationSession::query()->create([
                    'access_token_id' => $token?->getKey(),
                    'actor_id' => $actor->getKey(),
                    'company_id' => $company?->getKey(),
                    'status' => 'denied',
                    'denial_reason' => 'unauthorized_or_inactive_company',
                    'started_at' => now(),
                    'ended_at' => now(),
                    'start_ip' => $request->ip(),
                    'start_user_agent' => $request->userAgent(),
                ]);
            }

            throw new AuthorizationException('Representation is not allowed for this account or establishment.');
        }

        return DB::transaction(function () use ($actor, $company, $request, $token): ImpersonationSession {
            ImpersonationSession::query()
                ->where('access_token_id', $token->getKey())
                ->where('status', 'active')
                ->whereNull('ended_at')
                ->update(['status' => 'ended', 'ended_at' => now()]);

            return ImpersonationSession::query()->create([
                'access_token_id' => $token->getKey(),
                'actor_id' => $actor->getKey(),
                'company_id' => $company->getKey(),
                'status' => 'active',
                'started_at' => now(),
                'start_ip' => $request->ip(),
                'start_user_agent' => $request->userAgent(),
            ]);
        });
    }
}
