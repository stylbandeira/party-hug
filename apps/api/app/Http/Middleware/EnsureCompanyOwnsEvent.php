<?php

namespace App\Http\Middleware;

use App\Enums\UserType;
use App\Models\Event;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class EnsureCompanyOwnsEvent
{
    public function handle(Request $request, Closure $next): Response
    {
        $event = $request->route('event');
        $user = $request->user();

        if (
            $event instanceof Event
            && $user instanceof User
            && $user->getAttribute('user_type') !== UserType::Admin
            && (int) $event->created_by !== (int) $user->getKey()
        ) {
            abort(404);
        }

        return $next($request);
    }
}
