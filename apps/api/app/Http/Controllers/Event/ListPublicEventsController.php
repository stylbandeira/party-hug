<?php

namespace App\Http\Controllers\Event;

use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ListPublicEventsController extends Controller
{
    public function __invoke(Request $request): AnonymousResourceCollection
    {
        $term = trim((string) $request->query('search', ''));

        return EventResource::collection(Event::query()->with(['ticketTypes.batches'])
            ->where('status', 'active')->where('ends_at', '>=', now())
            ->when($term !== '', fn ($query) => $query->where('name', 'ilike', "%{$term}%"))
            ->orderBy('starts_at')->get());
    }
}
