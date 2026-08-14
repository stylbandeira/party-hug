<?php

namespace App\Http\Controllers\Company;

use App\Enums\UserType;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListCompaniesController extends Controller
{
    public function __invoke(): AnonymousResourceCollection
    {
        return UserResource::collection(User::query()->where('user_type', UserType::Company)->orderBy('name')->paginate(50));
    }
}
