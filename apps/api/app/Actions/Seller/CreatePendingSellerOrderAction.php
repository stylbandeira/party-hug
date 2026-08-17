<?php

namespace App\Actions\Seller;

use App\DTOs\Seller\CreateSellerOrderData;
use App\Enums\ProductStatus;
use App\Enums\SellerOrderStatus;
use App\Models\Event;
use App\Models\EventProduct;
use App\Models\SellerOrder;
use App\Models\User;
use App\Support\SellerEventSalesEligibility;
use Brick\Math\BigDecimal;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class CreatePendingSellerOrderAction
{
    /** @return array{SellerOrder, bool} */
    public function execute(Event $event, User $seller, CreateSellerOrderData $data): array
    {
        return DB::transaction(function () use ($event, $seller, $data): array {
            $existing = SellerOrder::query()->where('seller_id', $seller->getKey())->where('idempotency_key', $data->idempotencyKey)->lockForUpdate()->first();
            if ($existing) {
                return [$existing->load('items'), false];
            }
            if (! $event->assignedSellers()->where('users.id', $seller->getKey())->wherePivot('is_active', true)->exists()) {
                abort(404);
            }
            if (! SellerEventSalesEligibility::allows($event)) {
                throw ValidationException::withMessages(['event' => ['O evento não está disponível para novas vendas.']]);
            }
            $products = EventProduct::query()->with('product')->whereIn('id', array_map(fn ($item) => $item->eventProductId, $data->items))->lockForUpdate()->get()->keyBy('id');
            $total = BigDecimal::zero();
            $prepared = [];
            foreach ($data->items as $index => $item) {
                $eventProduct = $products->get($item->eventProductId);
                if (! $eventProduct instanceof EventProduct || (int) $eventProduct->event_id !== (int) $event->getKey() || ! $eventProduct->is_available || (int) $eventProduct->product->company_id !== (int) $event->created_by || $eventProduct->product->getAttribute('status') !== ProductStatus::Active) {
                    throw ValidationException::withMessages(["items.{$index}.event_product_id" => 'O produto não está disponível para este evento.']);
                }
                $unitPrice = BigDecimal::of($eventProduct->effectivePrice())->toScale(2);
                if (! $unitPrice->isEqualTo(BigDecimal::of($item->expectedUnitPrice)->toScale(2))) {
                    throw ValidationException::withMessages(["items.{$index}.expected_unit_price" => "O preço de {$eventProduct->product->name} foi alterado para R$ ".str_replace('.', ',', (string) $unitPrice).'. Atualize o carrinho.']);
                }
                $itemTotal = $unitPrice->multipliedBy($item->quantity)->toScale(2);
                $total = $total->plus($itemTotal);
                $prepared[] = ['event_product_id' => $eventProduct->getKey(), 'product_name' => $eventProduct->product->name, 'quantity' => $item->quantity, 'unit_price' => (string) $unitPrice, 'total_amount' => (string) $itemTotal];
            }
            if ($total->isGreaterThan('9999999999.99')) {
                throw ValidationException::withMessages(['items' => 'O total do pedido excede o limite permitido.']);
            }
            $order = SellerOrder::query()->create(['public_id' => (string) Str::uuid(), 'company_id' => $event->created_by, 'event_id' => $event->getKey(), 'seller_id' => $seller->getKey(), 'idempotency_key' => $data->idempotencyKey, 'status' => SellerOrderStatus::PendingPayment, 'total_amount' => (string) $total->toScale(2), 'expires_at' => now()->addMinutes(15)]);
            $order->items()->createMany($prepared);

            return [$order->load('items'), true];
        });
    }
}
