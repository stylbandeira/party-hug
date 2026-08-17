<?php

namespace App\Models;

use App\Enums\CheckoutSessionStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'public_id', 'seller_order_id', 'token_hash', 'token_ciphertext', 'status',
    'expires_at', 'used_at', 'cancelled_at', 'consumption_transaction_id',
    'last_failure_reason', 'failed_at',
])]
final class CheckoutSession extends Model
{
    public function getRouteKeyName(): string
    {
        return 'public_id';
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(SellerOrder::class, 'seller_order_id');
    }

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(ConsumptionTransaction::class, 'consumption_transaction_id');
    }

    protected function casts(): array
    {
        return [
            'status' => CheckoutSessionStatus::class,
            'token_ciphertext' => 'encrypted',
            'expires_at' => 'immutable_datetime',
            'used_at' => 'immutable_datetime',
            'cancelled_at' => 'immutable_datetime',
            'failed_at' => 'immutable_datetime',
        ];
    }
}
