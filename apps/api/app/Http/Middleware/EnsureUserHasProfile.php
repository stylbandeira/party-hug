<?php

namespace App\Http\Middleware;

use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class EnsureUserHasProfile
{
    public function __construct(private readonly ApplyImpersonationContext $impersonation) {}

    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next, string ...$profiles): Response
    {
        $this->impersonation->apply($request);
        $user = $request->user();

        abort_unless($user instanceof User, Response::HTTP_UNAUTHORIZED);
        abort_unless($user->getAttribute('status') === UserStatus::Active, Response::HTTP_FORBIDDEN, 'This account is inactive.');

        $allowedProfiles = array_map(
            static fn (string $profile): UserType => UserType::from($profile),
            $profiles,
        );

        abort_unless(
            in_array($user->getAttribute('user_type'), $allowedProfiles, true),
            Response::HTTP_FORBIDDEN,
            'This action is unauthorized for your profile.',
        );

        return $next($request);
    }
}
