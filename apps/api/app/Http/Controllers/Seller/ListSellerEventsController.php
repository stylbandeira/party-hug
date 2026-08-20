<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListSellerEventsController extends Controller
{
    public function __invoke(): AnonymousResourceCollection
    {
        $seller = request()->user();
        $events = Event::query()
            ->whereHas('assignedSellers', fn ($assigned) => $assigned
                ->where('users.id', $seller->getKey())
                ->where('event_seller_assignments.is_active', true))
            ->orderBy('starts_at')->get();

        return EventResource::collection($events);
    }
}
