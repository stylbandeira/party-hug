<?php

namespace App\Http\Controllers\Seller;

use App\Enums\SellerInvitationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\AuthenticatedRequest;
use App\Http\Resources\SellerInvitationResource;
use App\Models\SellerInvitation;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListMySellerInvitationsController extends Controller
{
    public function __invoke(AuthenticatedRequest $request): AnonymousResourceCollection
    {
        return SellerInvitationResource::collection(SellerInvitation::query()->with(['company', 'seller', 'sender', 'event'])->where('seller_id', $request->authenticatedUser()->getKey())->where('status', SellerInvitationStatus::Pending)->latest()->get());
    }
}
