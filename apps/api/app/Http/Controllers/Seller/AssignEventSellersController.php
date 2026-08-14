<?php

namespace App\Http\Controllers\Seller;

use App\Actions\Seller\ManageSellerTeamAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Seller\AssignSellersRequest;
use App\Models\Event;
use Illuminate\Http\JsonResponse;

final class AssignEventSellersController extends Controller
{
    public function __invoke(AssignSellersRequest $request, Event $event, ManageSellerTeamAction $action): JsonResponse
    {
        $action->assign($request->actor(), $event, $request->sellerIds());

        return response()->json(['message' => 'Colaboradores atribuídos com sucesso.']);
    }
}
