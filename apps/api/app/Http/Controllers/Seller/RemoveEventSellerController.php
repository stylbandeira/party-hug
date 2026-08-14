<?php

namespace App\Http\Controllers\Seller;

use App\Actions\Seller\ManageSellerTeamAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\AuthenticatedRequest;
use App\Models\Event;
use App\Models\User;
use Illuminate\Http\Response;

final class RemoveEventSellerController extends Controller
{
    public function __invoke(AuthenticatedRequest $request, Event $event, User $seller, ManageSellerTeamAction $action): Response
    {
        $action->unassign($request->authenticatedUser(), $event, $seller);

        return response()->noContent();
    }
}
