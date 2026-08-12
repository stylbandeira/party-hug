<?php

namespace App\Models;

use Database\Factories\TicketBatchFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use InvalidArgumentException;

#[Fillable([
    'event_id', 'ticket_type_id', 'name', 'ticket_price',
    'ticket_price_with_credit', 'consumption_credit', 'quantity',
    'starts_at', 'ends_at',
])]
class TicketBatch extends Model
{
    /** @use HasFactory<TicketBatchFactory> */
    use HasFactory;

    /** @var list<string> */
    private const MONEY_ATTRIBUTES = [
        'ticket_price',
        'ticket_price_with_credit',
        'consumption_credit',
    ];

    protected static function booted(): void
    {
        static::saving(function (TicketBatch $batch): void {
            foreach (self::MONEY_ATTRIBUTES as $attribute) {
                if (str_starts_with(trim((string) $batch->getAttribute($attribute)), '-')) {
                    throw new InvalidArgumentException("The {$attribute} value cannot be negative.");
                }
            }

            $ticketTypeEventId = $batch->ticketType()->value('event_id');

            if ((int) $ticketTypeEventId !== (int) $batch->event_id) {
                throw new InvalidArgumentException('The ticket batch and ticket type must belong to the same event.');
            }
        });
    }

    /** @return BelongsTo<Event, $this> */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /** @return BelongsTo<TicketType, $this> */
    public function ticketType(): BelongsTo
    {
        return $this->belongsTo(TicketType::class);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'ticket_price' => 'decimal:2',
            'ticket_price_with_credit' => 'decimal:2',
            'consumption_credit' => 'decimal:2',
            'quantity' => 'integer',
            'starts_at' => 'immutable_datetime',
            'ends_at' => 'immutable_datetime',
        ];
    }
}
