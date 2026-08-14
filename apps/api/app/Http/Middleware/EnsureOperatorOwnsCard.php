<?php

namespace App\Http\Middleware;

use App\Enums\UserType;
use App\Models\ConsumptionCard;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class EnsureOperatorOwnsCard
{
    public function handle(Request $request, Closure $next): Response
    {
        $card = $request->route('card');
        $user = $request->user();
        if ($card instanceof ConsumptionCard && $user instanceof User) {
            $ownerId = (int) $card->event()->value('created_by');
            $type = $user->getAttribute('user_type');
            $authorized = $type === UserType::Admin
                || ($type === UserType::Company
                ? $ownerId === (int) $user->getKey()
                : $type === UserType::Seller && $ownerId === (int) $user->company_id);
            abort_unless($authorized, 404);
        }

        return $next($request);
    }
}
