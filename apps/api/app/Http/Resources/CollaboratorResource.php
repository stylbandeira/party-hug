<?php

namespace App\Http\Resources;

use App\Enums\UserStatus;
use App\Models\CompanySeller;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class CollaboratorResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        /** @var CompanySeller $membership */ $membership = $this->resource;
        $seller = $membership->seller;
        abort_unless($seller instanceof User, 500);
        $status = $seller->getAttribute('status');
        $joinedAt = $membership->getAttribute('created_at');
        $removedAt = $membership->getAttribute('removed_at');

        return ['id' => $seller->getKey(), 'name' => $seller->getAttribute('name'), 'email' => $seller->getAttribute('email'), 'status' => $status instanceof UserStatus ? $status->value : null, 'is_active' => (bool) $membership->getAttribute('is_active'), 'joined_at' => $joinedAt instanceof CarbonInterface ? $joinedAt->toISOString() : null, 'removed_at' => $removedAt instanceof CarbonInterface ? $removedAt->toISOString() : null];
    }
}
