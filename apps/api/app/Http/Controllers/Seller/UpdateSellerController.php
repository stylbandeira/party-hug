<?php

namespace App\Http\Controllers\Seller;

use App\Enums\UserType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Seller\SaveSellerRequest;
use App\Http\Resources\UserResource;
use App\Models\User;

final class UpdateSellerController extends Controller
{
    public function __invoke(SaveSellerRequest $request, User $seller): UserResource
    {
        abort_unless($seller->getAttribute('user_type') === UserType::Seller, 404);
        $data = $request->validated();
        unset($data['password_confirmation']);
        if (empty($data['password'])) {
            unset($data['password']);
        }
        $seller->update($data);

        return new UserResource($seller->refresh());
    }
}
