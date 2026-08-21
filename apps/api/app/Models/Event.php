<?php

namespace App\Models;

use App\Enums\EventPaymentMode;
use App\Enums\EventStatus;
use App\Enums\UserType;
use Database\Factories\EventFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use InvalidArgumentException;

#[Fillable(['name', 'image_path', 'cover_image_path', 'starts_at', 'ends_at', 'payment_mode', 'status', 'created_by'])]
class Event extends Model
{
    /** @use HasFactory<EventFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::saving(function (Event $event): void {
            $creator = $event->creator()->first();
            $creatorType = $creator?->getAttribute('user_type');

            if (! in_array($creatorType, [UserType::Admin, UserType::Company], true)) {
                throw new InvalidArgumentException('Only admin and company users can create events.');
            }
        });
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return HasMany<TicketType, $this> */
    public function ticketTypes(): HasMany
    {
        return $this->hasMany(TicketType::class);
    }

    /** @return HasMany<TicketBatch, $this> */
    public function ticketBatches(): HasMany
    {
        return $this->hasMany(TicketBatch::class);
    }

    /** @return HasMany<EventTicket, $this> */
    public function tickets(): HasMany
    {
        return $this->hasMany(EventTicket::class);
    }

    /** @return HasMany<ConsumptionCard, $this> */
    public function consumptionCards(): HasMany
    {
        return $this->hasMany(ConsumptionCard::class);
    }

    /** @return HasManyThrough<CardTransaction, ConsumptionCard, $this> */
    public function cardTransactions(): HasManyThrough
    {
        return $this->hasManyThrough(CardTransaction::class, ConsumptionCard::class);
    }

    /** @return HasManyThrough<ConsumptionTransaction, ConsumptionCard, $this> */
    public function consumptionTransactions(): HasManyThrough
    {
        return $this->hasManyThrough(ConsumptionTransaction::class, ConsumptionCard::class);
    }

    /** @return HasMany<EventProduct, $this> */
    public function eventProducts(): HasMany
    {
        return $this->hasMany(EventProduct::class);
    }

    /** @return BelongsToMany<Product, $this> */
    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'event_products')
            ->withPivot(['price', 'is_available'])
            ->withTimestamps();
    }

    public function assignedSellers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'event_seller_assignments', 'event_id', 'seller_id')->withPivot(['assigned_by', 'is_active', 'removed_at'])->withTimestamps();
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_at' => 'immutable_datetime',
            'ends_at' => 'immutable_datetime',
            'payment_mode' => EventPaymentMode::class,
            'status' => EventStatus::class,
        ];
    }
}
