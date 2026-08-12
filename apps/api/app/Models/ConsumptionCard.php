<?php

namespace App\Models;

use App\Enums\ConsumptionCardStatus;
use Database\Factories\ConsumptionCardFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use InvalidArgumentException;

#[Fillable([
    'event_id', 'user_id', 'code', 'qr_code', 'status',
    'credit_balance', 'amount_consumed', 'amount_due',
])]
class ConsumptionCard extends Model
{
    /** @use HasFactory<ConsumptionCardFactory> */
    use HasFactory;

    /** @var list<string> */
    private const MONEY_ATTRIBUTES = ['credit_balance', 'amount_consumed', 'amount_due'];

    protected static function booted(): void
    {
        static::saving(function (ConsumptionCard $card): void {
            foreach (self::MONEY_ATTRIBUTES as $attribute) {
                if (str_starts_with(trim((string) $card->getAttribute($attribute)), '-')) {
                    throw new InvalidArgumentException("The {$attribute} value cannot be negative.");
                }
            }
        });
    }

    /** @return BelongsTo<Event, $this> */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return HasMany<CardTransaction, $this> */
    public function movements(): HasMany
    {
        return $this->hasMany(CardTransaction::class)->orderByDesc('occurred_at')->orderByDesc('id');
    }

    /** @return HasMany<CardTransaction, $this> */
    public function ledgerTransactions(): HasMany
    {
        return $this->hasMany(CardTransaction::class)->orderByDesc('occurred_at')->orderByDesc('id');
    }

    /** @return HasMany<ConsumptionTransaction, $this> */
    public function transactions(): HasMany
    {
        return $this->hasMany(ConsumptionTransaction::class)->orderByDesc('occurred_at')->orderByDesc('id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'status' => ConsumptionCardStatus::class,
            'credit_balance' => 'decimal:2',
            'amount_consumed' => 'decimal:2',
            'amount_due' => 'decimal:2',
        ];
    }
}
