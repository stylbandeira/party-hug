<?php

namespace App\Actions\Event;

use App\DTOs\Event\ListEventsData;
use App\Models\Event;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

final class ListEventsAction
{
    /** @return LengthAwarePaginator<int, Event> */
    public function execute(ListEventsData $data): LengthAwarePaginator
    {
        $query = Event::query()
            ->when($data->status, fn ($query, $status) => $query->where('status', $status->value))
            ->when($data->date, fn ($query, $date) => $query->whereDate('starts_at', $date->format('Y-m-d')))
            ->when($data->search, function ($query, string $search) {
                $query->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower($search).'%']);
            })
            ->orderByDesc('starts_at')
            ->orderByDesc('id');

        return $query->paginate(
            perPage: $data->perPage,
            page: $data->page,
        );
    }
}
