<?php

namespace App\Http\Controllers\Seller;

use App\Enums\EventStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListSellerEventsController extends Controller
{
    public function __invoke(): AnonymousResourceCollection
    {
        $seller = request()->user();
        $hasMemberships = $seller->sellerMemberships()->exists();
        $events = Event::query()->whereIn('status', [EventStatus::Draft, EventStatus::Active])
            ->when($hasMemberships, fn ($query) => $query->whereHas('assignedSellers', fn ($assigned) => $assigned->where('users.id', $seller->getKey())->where('event_seller_assignments.is_active', true)), fn ($query) => $query->where('created_by', $seller->company_id))
            ->orderBy('starts_at')->get();

        return EventResource::collection($events);
    }
}
