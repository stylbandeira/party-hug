<?php

namespace App\Models;

use Database\Factories\ConsumptionTransactionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use InvalidArgumentException;

#[Fillable([
    'public_id', 'consumption_card_id', 'client_id', 'seller_order_id', 'seller_id',
    'event_id', 'company_id', 'total_amount', 'balance_used', 'excess_amount',
    'initial_status', 'final_status', 'occurred_at',
])]
class ConsumptionTransaction extends Model
{
    /** @use HasFactory<ConsumptionTransactionFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::saving(function (ConsumptionTransaction $transaction): void {
            if (str_starts_with(trim((string) $transaction->total_amount), '-')) {
                throw new InvalidArgumentException('The transaction total cannot be negative.');
            }
        });
    }

    /** @return BelongsTo<ConsumptionCard, $this> */
    public function card(): BelongsTo
    {
        return $this->belongsTo(ConsumptionCard::class, 'consumption_card_id');
    }

    /** @return HasMany<ConsumptionTransactionItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(ConsumptionTransactionItem::class);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'total_amount' => 'decimal:2',
            'balance_used' => 'decimal:2',
            'excess_amount' => 'decimal:2',
            'occurred_at' => 'immutable_datetime',
        ];
    }
}
