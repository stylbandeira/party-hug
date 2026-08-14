<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Http\Requests\Seller\TeamListRequest;
use App\Http\Resources\CollaboratorResource;
use App\Http\Resources\SellerInvitationResource;
use App\Models\CompanySeller;
use App\Models\SellerInvitation;
use Illuminate\Http\JsonResponse;

final class ListCompanyTeamController extends Controller
{
    public function __invoke(TeamListRequest $request): JsonResponse
    {
        $company = $request->actor();
        $search = $request->search();
        $members = CompanySeller::query()->with('seller')->where('company_id', $company->getKey())->where('is_active', true)->when($search, fn ($query, $term) => $query->whereHas('seller', fn ($seller) => $seller->where(fn ($fields) => $fields->where('name', 'ilike', "%{$term}%")->orWhere('email', 'ilike', "%{$term}%"))))->latest()->get();
        $invitations = SellerInvitation::query()->with(['company', 'seller', 'sender', 'event'])->where('company_id', $company->getKey())->latest()->get();

        return response()->json(['data' => ['collaborators' => CollaboratorResource::collection($members)->resolve(), 'invitations' => SellerInvitationResource::collection($invitations)->resolve()]]);
    }
}
