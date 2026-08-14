<?php

namespace App\Actions\Report;

use App\DTOs\Report\SalesReportData;
use App\DTOs\Report\SalesReportFiltersData;
use App\DTOs\Report\SalesReportGroupData;
use Brick\Math\BigDecimal;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

final class ShowSalesReportAction
{
    public function execute(SalesReportFiltersData $filters, ?int $companyId): SalesReportData
    {
        $base = $this->baseQuery($filters, $companyId);
        $byProduct = $this->groups(
            (clone $base)
                ->join('event_products', 'event_products.id', '=', 'items.event_product_id')
                ->join('products', 'products.id', '=', 'event_products.product_id')
                ->groupBy('products.id', 'products.name')
                ->selectRaw('products.id AS group_id, products.name AS group_label, SUM(items.quantity) AS quantity, SUM(items.total_amount) AS amount'),
        );
        $byPeriod = $this->groups(
            (clone $base)
                ->groupByRaw('DATE(transactions.occurred_at)')
                ->selectRaw('DATE(transactions.occurred_at) AS group_id, DATE(transactions.occurred_at) AS group_label, SUM(items.quantity) AS quantity, SUM(items.total_amount) AS amount'),
            orderById: true,
        );
        $byCard = $this->groups(
            (clone $base)
                ->groupBy('cards.id', 'cards.code')
                ->selectRaw('cards.id AS group_id, cards.code AS group_label, SUM(items.quantity) AS quantity, SUM(items.total_amount) AS amount'),
        );
        $byEvent = $this->groups(
            (clone $base)
                ->join('events', 'events.id', '=', 'cards.event_id')
                ->groupBy('events.id', 'events.name')
                ->selectRaw('events.id AS group_id, events.name AS group_label, SUM(items.quantity) AS quantity, SUM(items.total_amount) AS amount'),
        );
        $totals = (clone $base)->selectRaw('COALESCE(SUM(items.quantity), 0) AS quantity, COALESCE(SUM(items.total_amount), 0) AS amount')->first();

        return new SalesReportData(
            byProduct: $byProduct,
            byPeriod: $byPeriod,
            byCard: $byCard,
            byEvent: $byEvent,
            totalQuantity: (int) $totals->quantity,
            totalAmount: $this->money($totals->amount),
        );
    }

    private function baseQuery(SalesReportFiltersData $filters, ?int $companyId): Builder
    {
        return DB::table('consumption_transaction_items as items')
            ->join('consumption_transactions as transactions', 'transactions.id', '=', 'items.consumption_transaction_id')
            ->join('consumption_cards as cards', 'cards.id', '=', 'transactions.consumption_card_id')
            ->join('events as company_events', 'company_events.id', '=', 'cards.event_id')
            ->when($companyId, fn (Builder $query, int $id): Builder => $query->where('company_events.created_by', $id))
            ->when($filters->dateFrom, fn (Builder $query, $date): Builder => $query->whereDate('transactions.occurred_at', '>=', $date->format('Y-m-d')))
            ->when($filters->dateTo, fn (Builder $query, $date): Builder => $query->whereDate('transactions.occurred_at', '<=', $date->format('Y-m-d')))
            ->when($filters->eventId, fn (Builder $query, int $eventId): Builder => $query->where('cards.event_id', $eventId))
            ->when($filters->cardId, fn (Builder $query, int $cardId): Builder => $query->where('cards.id', $cardId));
    }

    /** @return Collection<int, SalesReportGroupData> */
    private function groups(Builder $query, bool $orderById = false): Collection
    {
        $query = $orderById ? $query->orderBy('group_id') : $query->orderByDesc('amount')->orderBy('group_label');

        return $query->get()->map(fn (object $row): SalesReportGroupData => new SalesReportGroupData(
            id: is_numeric($row->group_id) ? (int) $row->group_id : (string) $row->group_id,
            label: (string) $row->group_label,
            quantity: (int) $row->quantity,
            amount: $this->money($row->amount),
        ));
    }

    private function money(mixed $amount): string
    {
        return (string) BigDecimal::of(is_numeric($amount) ? (string) $amount : '0')->toScale(2);
    }
}
