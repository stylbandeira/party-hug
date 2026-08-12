<?php

namespace App\Models;

use Database\Factories\ConsumptionTransactionItemFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use InvalidArgumentException;

#[Fillable([
    'consumption_transaction_id', 'event_product_id', 'quantity',
    'unit_price', 'total_amount',
])]
class ConsumptionTransactionItem extends Model
{
    /** @use HasFactory<ConsumptionTransactionItemFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::saving(function (ConsumptionTransactionItem $item): void {
            if ((int) $item->quantity < 1) {
                throw new InvalidArgumentException('The transaction item quantity must be at least one.');
            }

            foreach (['unit_price', 'total_amount'] as $attribute) {
                if (str_starts_with(trim((string) $item->getAttribute($attribute)), '-')) {
                    throw new InvalidArgumentException("The {$attribute} value cannot be negative.");
                }
            }

            $transactionEventId = $item->transaction()->with('card')->first()?->card->event_id;
            $productEventId = $item->eventProduct()->value('event_id');
            if ((int) $transactionEventId !== (int) $productEventId) {
                throw new InvalidArgumentException('The transaction card and product must belong to the same event.');
            }

            if (self::toCents((string) $item->unit_price) * (int) $item->quantity !== self::toCents((string) $item->total_amount)) {
                throw new InvalidArgumentException('The item total must equal unit price multiplied by quantity.');
            }
        });
    }

    /** @return BelongsTo<ConsumptionTransaction, $this> */
    public function transaction(): BelongsTo
    {
        return $this->belongsTo(ConsumptionTransaction::class, 'consumption_transaction_id');
    }

    /** @return BelongsTo<EventProduct, $this> */
    public function eventProduct(): BelongsTo
    {
        return $this->belongsTo(EventProduct::class);
    }

    private static function toCents(string $amount): int
    {
        [$whole, $decimal] = array_pad(explode('.', $amount, 2), 2, '');

        return ((int) $whole * 100) + (int) str_pad(substr($decimal, 0, 2), 2, '0');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_price' => 'decimal:2',
            'total_amount' => 'decimal:2',
        ];
    }
}
