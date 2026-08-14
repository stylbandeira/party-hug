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
        return EventResource::collection(Event::query()->where('created_by', request()->user()->company_id)->whereIn('status', [EventStatus::Draft, EventStatus::Active])->orderBy('starts_at')->get());
    }
}
