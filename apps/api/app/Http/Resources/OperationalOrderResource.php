<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class OperationalOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $session = $this->resource->checkoutSessions->sortByDesc('id')->first();
        $transaction = $session?->transaction;
        $status = $this->resource->status->value;
        if ($status === 'pending_payment' && $session?->failed_at !== null) {
            $status = 'payment_failed';
        }

        return [
            'id' => $this->resource->public_id,
            'status' => $status,
            'total' => $this->resource->total_amount,
            'created_at' => $this->resource->created_at?->toISOString(),
            'event' => ['id' => $this->resource->event->getKey(), 'name' => $this->resource->event->name],
            'seller' => ['id' => $this->resource->seller->getKey(), 'name' => $this->resource->seller->name],
            'transaction' => $transaction === null ? null : [
                'id' => $transaction->public_id,
                'status' => $transaction->final_status,
                'total' => $transaction->total_amount,
                'balance_used' => $transaction->balance_used,
                'excess_amount' => $transaction->excess_amount,
                'occurred_at' => $transaction->occurred_at?->toISOString(),
            ],
            'failure' => $session?->last_failure_reason === null ? null : [
                'reason' => $session->last_failure_reason,
                'occurred_at' => $session->failed_at?->toISOString(),
            ],
            'items' => $this->resource->items->map(fn ($item): array => [
                'name' => $item->product_name,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
                'total' => $item->total_amount,
            ])->values(),
        ];
    }
}
