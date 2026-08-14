<?php

namespace App\Http\Controllers\Seller;

use App\Actions\Seller\ManageSellerTeamAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\AuthenticatedRequest;
use App\Models\User;
use Illuminate\Http\Response;

final class RemoveCollaboratorController extends Controller
{
    public function __invoke(AuthenticatedRequest $request, User $seller, ManageSellerTeamAction $action): Response
    {
        $action->removeCollaborator($request->authenticatedUser(), $seller);

        return response()->noContent();
    }
}
