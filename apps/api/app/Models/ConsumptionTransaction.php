<?php

namespace App\Models;

use Database\Factories\ConsumptionTransactionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use InvalidArgumentException;

#[Fillable([
    'consumption_card_id', 'event_product_id', 'quantity',
    'unit_price', 'total_amount', 'occurred_at',
])]
class ConsumptionTransaction extends Model
{
    /** @use HasFactory<ConsumptionTransactionFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::saving(function (ConsumptionTransaction $transaction): void {
            if ((int) $transaction->quantity < 1) {
                throw new InvalidArgumentException('The transaction quantity must be at least one.');
            }

            foreach (['unit_price', 'total_amount'] as $attribute) {
                if (str_starts_with(trim((string) $transaction->getAttribute($attribute)), '-')) {
                    throw new InvalidArgumentException("The {$attribute} value cannot be negative.");
                }
            }

            $cardEventId = $transaction->card()->value('event_id');
            $productEventId = $transaction->eventProduct()->value('event_id');
            if ((int) $cardEventId !== (int) $productEventId) {
                throw new InvalidArgumentException('The card and product must belong to the same event.');
            }

            $expectedTotalInCents = self::toCents((string) $transaction->unit_price) * (int) $transaction->quantity;
            if ($expectedTotalInCents !== self::toCents((string) $transaction->total_amount)) {
                throw new InvalidArgumentException('The transaction total must equal unit price multiplied by quantity.');
            }
        });
    }

    private static function toCents(string $amount): int
    {
        [$whole, $decimal] = array_pad(explode('.', $amount, 2), 2, '');

        return ((int) $whole * 100) + (int) str_pad(substr($decimal, 0, 2), 2, '0');
    }

    /** @return BelongsTo<ConsumptionCard, $this> */
    public function card(): BelongsTo
    {
        return $this->belongsTo(ConsumptionCard::class, 'consumption_card_id');
    }

    /** @return BelongsTo<EventProduct, $this> */
    public function eventProduct(): BelongsTo
    {
        return $this->belongsTo(EventProduct::class);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_price' => 'decimal:2',
            'total_amount' => 'decimal:2',
            'occurred_at' => 'immutable_datetime',
        ];
    }
}
