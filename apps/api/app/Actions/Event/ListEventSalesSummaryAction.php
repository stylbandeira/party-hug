<?php

namespace App\Actions\Event;

use App\DTOs\Event\ProductSalesSummaryData;
use App\Models\Event;
use Brick\Math\BigDecimal;
use Brick\Math\RoundingMode;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

final class ListEventSalesSummaryAction
{
    /** @return Collection<int, ProductSalesSummaryData> */
    public function execute(Event $event): Collection
    {
        return DB::table('consumption_transaction_items as items')
            ->join('consumption_transactions as transactions', 'transactions.id', '=', 'items.consumption_transaction_id')
            ->join('consumption_cards as cards', 'cards.id', '=', 'transactions.consumption_card_id')
            ->join('event_products', 'event_products.id', '=', 'items.event_product_id')
            ->join('products', 'products.id', '=', 'event_products.product_id')
            ->where('cards.event_id', $event->getKey())
            ->where('event_products.event_id', $event->getKey())
            ->groupBy('products.id', 'products.name')
            ->orderByDesc(DB::raw('SUM(items.quantity)'))
            ->orderBy('products.name')
            ->selectRaw('products.id AS product_id, products.name AS product_name, SUM(items.quantity) AS quantity, SUM(items.total_amount) AS amount')
            ->get()
            ->map(function (object $row): ProductSalesSummaryData {
                $quantity = (int) $row->quantity;
                $amount = BigDecimal::of((string) $row->amount)->toScale(2);

                return new ProductSalesSummaryData(
                    productId: (int) $row->product_id,
                    productName: (string) $row->product_name,
                    quantity: $quantity,
                    averageUnitPrice: (string) $amount->dividedBy($quantity, 2, RoundingMode::HALF_UP),
                    amount: (string) $amount,
                );
            });
    }
}
