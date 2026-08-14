<?php

namespace App\Models;

use App\Enums\SellerInvitationStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['company_id', 'seller_id', 'sender_id', 'event_id', 'email', 'status', 'expires_at', 'responded_at', 'cancelled_at'])]
final class SellerInvitation extends Model
{
    protected function casts(): array
    {
        return ['status' => SellerInvitationStatus::class, 'expires_at' => 'immutable_datetime', 'responded_at' => 'immutable_datetime', 'cancelled_at' => 'immutable_datetime'];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(User::class, 'company_id');
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }
}
