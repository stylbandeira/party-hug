<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['seller_order_id', 'event_product_id', 'product_name', 'quantity', 'unit_price', 'total_amount'])]
final class SellerOrderItem extends Model
{
    protected function casts(): array
    {
        return ['unit_price' => 'decimal:2', 'total_amount' => 'decimal:2', 'quantity' => 'integer'];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(SellerOrder::class, 'seller_order_id');
    }

    public function eventProduct(): BelongsTo
    {
        return $this->belongsTo(EventProduct::class);
    }
}
