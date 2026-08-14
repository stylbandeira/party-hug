<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListSellerEstablishmentsController extends Controller
{
    public function __invoke(): AnonymousResourceCollection
    {
        $company = request()->user()->company;

        return UserResource::collection($company ? collect([$company]) : collect());
    }
}
