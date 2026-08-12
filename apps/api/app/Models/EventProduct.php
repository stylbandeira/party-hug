<?php

namespace App\Models;

use Database\Factories\EventProductFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use InvalidArgumentException;

#[Fillable(['event_id', 'product_id', 'price', 'is_available'])]
class EventProduct extends Model
{
    /** @use HasFactory<EventProductFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::saving(function (EventProduct $eventProduct): void {
            if ($eventProduct->price !== null && str_starts_with(trim((string) $eventProduct->price), '-')) {
                throw new InvalidArgumentException('The event product price cannot be negative.');
            }
        });
    }

    /** @return BelongsTo<Event, $this> */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /** @return HasMany<ConsumptionTransactionItem, $this> */
    public function transactionItems(): HasMany
    {
        return $this->hasMany(ConsumptionTransactionItem::class);
    }

    public function effectivePrice(): string
    {
        return (string) ($this->price ?? $this->product->price);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'is_available' => 'boolean',
        ];
    }
}
