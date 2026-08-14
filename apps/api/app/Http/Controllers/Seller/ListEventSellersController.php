<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\AuthenticatedRequest;
use App\Http\Resources\UserResource;
use App\Models\Event;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListEventSellersController extends Controller
{
    public function __invoke(AuthenticatedRequest $request, Event $event): AnonymousResourceCollection
    {
        return UserResource::collection($event->assignedSellers()->wherePivot('is_active', true)->get());
    }
}
