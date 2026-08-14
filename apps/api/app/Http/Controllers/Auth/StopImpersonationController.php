<?php

namespace App\Http\Controllers\Auth;

use App\Actions\Auth\StopImpersonationAction;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class StopImpersonationController extends Controller
{
    public function __invoke(Request $request, StopImpersonationAction $action): Response
    {
        $action->execute($request);

        return response()->noContent();
    }
}
