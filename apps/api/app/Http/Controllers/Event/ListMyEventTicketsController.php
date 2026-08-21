<?php

namespace App\Http\Controllers\Event;

use App\Http\Controllers\Controller;
use App\Http\Resources\EventTicketResource;
use App\Models\EventTicket;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListMyEventTicketsController extends Controller
{
    public function __invoke(Request $request): AnonymousResourceCollection
    {
        return EventTicketResource::collection(
            EventTicket::query()
                ->with(['event', 'batch.ticketType'])
                ->where('user_id', $request->user()->getKey())
                ->latest()
                ->get(),
        );
    }
}
