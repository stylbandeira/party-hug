<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterEstablishmentRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

final class RegisterEstablishmentController extends Controller
{
    public function __invoke(RegisterEstablishmentRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = DB::transaction(fn (): User => User::query()->create([
            'name' => trim($data['establishment_name']),
            'responsible_name' => trim($data['responsible_name']),
            'email' => $data['email'],
            'phone' => $data['phone'],
            'cpf' => $data['cpf'] ?? null,
            'cnpj' => $data['cnpj'] ?? null,
            'password' => $data['password'],
            'user_type' => UserType::Company,
            // Self-service establishments are active while manual approval is disabled.
            'status' => UserStatus::Active,
        ]));

        return (new UserResource($user))->response()->setStatusCode(Response::HTTP_CREATED);
    }
}
