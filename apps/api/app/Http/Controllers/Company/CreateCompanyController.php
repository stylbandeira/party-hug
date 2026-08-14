<?php

namespace App\Http\Controllers\Company;

use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Company\SaveCompanyRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;

final class CreateCompanyController extends Controller
{
    public function __invoke(SaveCompanyRequest $request): JsonResponse
    {
        $data = $request->validated();
        unset($data['password_confirmation']);
        $data['user_type'] = UserType::Company;
        $data['status'] ??= UserStatus::Active;

        return (new UserResource(User::query()->create($data)))->response()->setStatusCode(201);
    }
}
