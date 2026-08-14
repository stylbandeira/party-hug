<?php

namespace App\Http\Middleware;

use App\Models\Event;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class EnsureCompanyOwnsEvent
{
    public function handle(Request $request, Closure $next): Response
    {
        $event = $request->route('event');
        if ($event instanceof Event && (int) $event->created_by !== (int) $request->user()?->getAuthIdentifier()) {
            abort(404);
        }

        return $next($request);
    }
}
