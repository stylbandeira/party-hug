<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['company_id', 'seller_id', 'invitation_id', 'added_by', 'is_active', 'removed_at'])]
final class CompanySeller extends Model
{
    protected $table = 'company_seller';

    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'removed_at' => 'immutable_datetime'];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(User::class, 'company_id');
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function invitation(): BelongsTo
    {
        return $this->belongsTo(SellerInvitation::class);
    }
}
