<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListSellerEstablishmentsController extends Controller
{
    public function __invoke(): AnonymousResourceCollection
    {
        $seller = request()->user();
        $companies = $seller->sellerMemberships()->where('is_active', true)->with('company')->get()->pluck('company');
        if ($companies->isEmpty() && $seller->company) {
            $companies = collect([$seller->company]);
        }

        return UserResource::collection($companies);
    }
}
