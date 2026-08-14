<?php

namespace App\Http\Controllers\Seller;

use App\Actions\Seller\ManageSellerTeamAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\AuthenticatedRequest;
use App\Models\SellerInvitation;
use Illuminate\Http\Response;

final class CancelSellerInvitationController extends Controller
{
    public function __invoke(AuthenticatedRequest $request, SellerInvitation $invitation, ManageSellerTeamAction $action): Response
    {
        $action->cancel($request->authenticatedUser(), $invitation);

        return response()->noContent();
    }
}
