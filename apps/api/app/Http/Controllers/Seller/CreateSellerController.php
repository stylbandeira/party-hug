<?php

namespace App\Http\Controllers\Seller;

use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Seller\SaveSellerRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;

final class CreateSellerController extends Controller
{
    public function __invoke(SaveSellerRequest $request): JsonResponse
    {
        $data = $request->validated();
        unset($data['password_confirmation']);
        $data['user_type'] = UserType::Seller;
        $data['status'] ??= UserStatus::Active;

        return (new UserResource(User::query()->create($data)))->response()->setStatusCode(201);
    }
}
