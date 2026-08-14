<?php

namespace App\Http\Controllers\Seller;

use App\Enums\UserType;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListSellersController extends Controller
{
    public function __invoke(): AnonymousResourceCollection
    {
        return UserResource::collection(User::query()->where('user_type', UserType::Seller)->with('company')->orderBy('name')->paginate(100));
    }
}
