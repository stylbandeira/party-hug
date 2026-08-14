<?php

namespace App\Http\Controllers\Auth;

use App\Actions\Auth\StartImpersonationAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\StartImpersonationRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;

final class StartImpersonationController extends Controller
{
    public function __invoke(StartImpersonationRequest $request, StartImpersonationAction $action): JsonResponse
    {
        $session = $action->execute($request, $request->integer('company_id'));

        return response()->json(['data' => [
            'active' => true,
            'company' => new UserResource($session->company()->firstOrFail()),
            'started_at' => $session->started_at,
        ]]);
    }
}
