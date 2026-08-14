<?php

namespace App\Actions\Event;

use App\DTOs\Event\ListEventHistoryData;
use App\Enums\CardTransactionType;
use App\Models\Event;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

final class ListEventHistoryAction
{
    /** @return LengthAwarePaginator<int, Event> */
    public function execute(ListEventHistoryData $data, ?int $companyId): LengthAwarePaginator
    {
        $query = Event::query()
            ->when($companyId, fn ($query, int $id) => $query->where('created_by', $id))
            ->withCount('consumptionCards as participants_count')
            ->withSum('consumptionTransactions as consumption_amount', 'total_amount')
            ->withSum([
                'cardTransactions as revenue_amount' => fn ($query) => $query->whereIn('type', [
                    CardTransactionType::Credit->value,
                    CardTransactionType::Payment->value,
                ]),
            ], 'amount')
            ->where('ends_at', '<=', now())
            ->when($data->name, function ($query, string $name): void {
                $query->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower($name).'%']);
            })
            ->when($data->dateFrom, fn ($query, $date) => $query->whereDate('starts_at', '>=', $date->format('Y-m-d')))
            ->when($data->dateTo, fn ($query, $date) => $query->whereDate('starts_at', '<=', $date->format('Y-m-d')))
            ->when($data->status, fn ($query, $status) => $query->where('status', $status->value))
            ->orderByDesc('starts_at')
            ->orderByDesc('id');

        return $query->paginate(perPage: $data->perPage, page: $data->page);
    }
}
