<?php

namespace App\Http\Controllers\Seller;

use App\Actions\Seller\ManageSellerTeamAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Seller\InviteSellerRequest;
use App\Http\Resources\SellerInvitationResource;
use Illuminate\Http\JsonResponse;

final class InviteSellerController extends Controller
{
    public function __invoke(InviteSellerRequest $request, ManageSellerTeamAction $action): JsonResponse
    {
        $data = $request->toDto();

        return (new SellerInvitationResource($action->invite($request->actor(), $request->actor(), $data->email)))->response()->setStatusCode(201);
    }
}
