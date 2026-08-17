<?php

namespace App\Http\Controllers\Operations;

use App\Http\Controllers\Controller;
use App\Http\Requests\Operations\ListOperationalPaymentsRequest;
use App\Http\Resources\OperationalOrderResource;
use App\Models\SellerOrder;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

final class ListOperationalPaymentsController extends Controller
{
    public function __invoke(ListOperationalPaymentsRequest $request): JsonResponse
    {
        $data = $request->toDto();
        $companyId = $request->user()->getKey();
        $query = SellerOrder::query()
            ->where('company_id', $companyId)
            ->when($data->dateFrom, fn (Builder $query, string $date) => $query->where('created_at', '>=', $date.' 00:00:00'))
            ->when($data->dateTo, fn (Builder $query, string $date) => $query->where('created_at', '<=', $date.' 23:59:59'))
            ->when($data->eventId, fn (Builder $query, int $id) => $query->where('event_id', $id))
            ->when($data->sellerId, fn (Builder $query, int $id) => $query->where('seller_id', $id))
            ->when($data->search, function (Builder $query, string $search): void {
                $term = trim($search);
                $query->where(fn (Builder $fields) => $fields->whereRaw('LOWER(CAST(public_id AS TEXT)) LIKE ?', ['%'.mb_strtolower($term).'%'])
                    ->orWhereHas('checkoutSessions.transaction', fn (Builder $transaction) => $transaction->whereRaw('LOWER(CAST(public_id AS TEXT)) LIKE ?', ['%'.mb_strtolower($term).'%'])));
            })
            ->when($data->status, function (Builder $query, string $status): void {
                if ($status === 'payment_failed') {
                    $query->where('status', 'pending_payment')->whereHas('checkoutSessions', fn (Builder $session) => $session->whereNotNull('failed_at'));
                } else {
                    $query->where('status', $status);
                }
            });

        $summaryQuery = clone $query;
        $sellerRows = (clone $query)->where('status', 'paid')
            ->selectRaw('seller_id, COUNT(*) as orders_count, COALESCE(SUM(total_amount), 0) as total_sold')
            ->with('seller:id,name')->groupBy('seller_id')->orderByDesc('total_sold')->get();
        $paginator = $query->with(['event:id,name', 'seller:id,name', 'items', 'checkoutSessions.transaction'])
            ->latest()->paginate($data->perPage, page: $data->page);

        return response()->json([
            'data' => OperationalOrderResource::collection($paginator->items())->resolve($request),
            'summary' => [
                'total_sold' => self::formatMoney((clone $summaryQuery)->where('status', 'paid')->sum('total_amount')),
                'orders_count' => (clone $summaryQuery)->count(),
                'refused_payments' => (clone $summaryQuery)->whereHas('checkoutSessions', fn (Builder $session) => $session->whereNotNull('failed_at'))->count(),
                'by_seller' => $sellerRows->map(fn (SellerOrder $row): array => [
                    'seller_id' => $row->seller_id,
                    'seller_name' => $row->seller->name,
                    'orders_count' => (int) $row->getAttribute('orders_count'),
                    'total_sold' => self::formatMoney($row->getAttribute('total_sold')),
                ])->values(),
            ],
            'meta' => [
                'current_page' => $paginator->currentPage(), 'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(), 'total' => $paginator->total(),
            ],
            'filters' => [
                'events' => SellerOrder::query()->where('company_id', $companyId)->with('event:id,name')
                    ->select('event_id')->distinct()->get()->map(fn (SellerOrder $order): array => ['id' => $order->event_id, 'name' => $order->event->name])->values(),
                'sellers' => SellerOrder::query()->where('company_id', $companyId)->with('seller:id,name')
                    ->select('seller_id')->distinct()->get()->map(fn (SellerOrder $order): array => ['id' => $order->seller_id, 'name' => $order->seller->name])->values(),
            ],
        ]);
    }

    private static function formatMoney(mixed $value): string
    {
        return number_format((float) $value, 2, '.', '');
    }
}
