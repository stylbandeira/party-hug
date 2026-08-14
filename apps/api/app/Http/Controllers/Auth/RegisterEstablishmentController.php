<?php

namespace App\Http\Controllers\Auth;

use App\Actions\Auth\RegisterEstablishmentAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterEstablishmentRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

final class RegisterEstablishmentController extends Controller
{
    public function __invoke(RegisterEstablishmentRequest $request, RegisterEstablishmentAction $action): JsonResponse
    {
        $user = $action->execute($request->toDto());

        return (new UserResource($user))->response()->setStatusCode(Response::HTTP_CREATED);
    }
}
