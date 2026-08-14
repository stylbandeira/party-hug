<?php

namespace App\Http\Controllers\Seller;

use App\Actions\Seller\ManageSellerTeamAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Seller\RespondSellerInvitationRequest;
use App\Http\Resources\SellerInvitationResource;
use App\Models\SellerInvitation;

final class RespondSellerInvitationController extends Controller
{
    public function __invoke(RespondSellerInvitationRequest $request, SellerInvitation $invitation, ManageSellerTeamAction $action): SellerInvitationResource
    {
        return new SellerInvitationResource($action->respond($request->actor(), $invitation, $request->responseValue()));
    }
}
