<?php

namespace App\Models;

use App\Enums\CardTransactionType;
use Database\Factories\CardTransactionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use InvalidArgumentException;
use LogicException;

#[Fillable([
    'consumption_card_id', 'type', 'amount', 'description', 'occurred_at',
    'reference_type', 'reference_id', 'metadata', 'created_by',
])]
class CardTransaction extends Model
{
    /** @use HasFactory<CardTransactionFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::creating(function (CardTransaction $transaction): void {
            if (str_starts_with(trim((string) $transaction->amount), '-')) {
                throw new InvalidArgumentException('The ledger transaction amount cannot be negative.');
            }
        });
        static::updating(fn () => throw new LogicException('Ledger transactions are immutable.'));
        static::deleting(fn () => throw new LogicException('Ledger transactions cannot be deleted.'));
    }

    /** @return BelongsTo<ConsumptionCard, $this> */
    public function card(): BelongsTo
    {
        return $this->belongsTo(ConsumptionCard::class, 'consumption_card_id');
    }

    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'type' => CardTransactionType::class,
            'amount' => 'decimal:2',
            'metadata' => 'array',
            'occurred_at' => 'immutable_datetime',
        ];
    }
}
