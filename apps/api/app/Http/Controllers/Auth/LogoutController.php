<?php

namespace App\Http\Controllers\Auth;

use App\Actions\Auth\LogoutAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\AuthenticatedRequest;
use Symfony\Component\HttpFoundation\Response;

final class LogoutController extends Controller
{
    public function __invoke(AuthenticatedRequest $request, LogoutAction $action): Response
    {
        $action->execute($request->authenticatedUser());

        return response()->noContent();
    }
}
