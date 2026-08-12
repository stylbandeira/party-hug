<?php

namespace App\Models;

use App\Enums\CardMovementType;
use Database\Factories\CardMovementFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use InvalidArgumentException;

#[Fillable(['consumption_card_id', 'type', 'amount', 'description', 'occurred_at'])]
class CardMovement extends Model
{
    /** @use HasFactory<CardMovementFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::saving(function (CardMovement $movement): void {
            if (str_starts_with(trim((string) $movement->amount), '-')) {
                throw new InvalidArgumentException('The movement amount cannot be negative.');
            }
        });
    }

    /** @return BelongsTo<ConsumptionCard, $this> */
    public function card(): BelongsTo
    {
        return $this->belongsTo(ConsumptionCard::class, 'consumption_card_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'type' => CardMovementType::class,
            'amount' => 'decimal:2',
            'occurred_at' => 'immutable_datetime',
        ];
    }
}
