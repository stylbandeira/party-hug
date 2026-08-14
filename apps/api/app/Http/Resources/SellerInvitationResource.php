<?php

namespace App\Http\Resources;

use App\Enums\SellerInvitationStatus;
use App\Models\Event;
use App\Models\SellerInvitation;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class SellerInvitationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        /** @var SellerInvitation $invitation */ $invitation = $this->resource;
        $status = $invitation->getAttribute('status');
        $company = $invitation->company;
        $seller = $invitation->seller;
        $sender = $invitation->sender;
        $event = $invitation->event;
        $expiresAt = $invitation->getAttribute('expires_at');
        $respondedAt = $invitation->getAttribute('responded_at');
        $createdAt = $invitation->getAttribute('created_at');

        return ['id' => $invitation->getKey(), 'email' => $invitation->getAttribute('email'), 'status' => $status instanceof SellerInvitationStatus ? $status->value : null, 'company' => ['id' => $invitation->getAttribute('company_id'), 'name' => $company instanceof User ? $company->getAttribute('name') : null], 'seller' => $seller instanceof User ? ['id' => $seller->getKey(), 'name' => $seller->getAttribute('name'), 'email' => $seller->getAttribute('email')] : null, 'sender' => ['id' => $invitation->getAttribute('sender_id'), 'name' => $sender instanceof User ? $sender->getAttribute('name') : null], 'event' => $event instanceof Event ? ['id' => $event->getKey(), 'name' => $event->getAttribute('name')] : null, 'expires_at' => $expiresAt instanceof CarbonInterface ? $expiresAt->toISOString() : null, 'responded_at' => $respondedAt instanceof CarbonInterface ? $respondedAt->toISOString() : null, 'created_at' => $createdAt instanceof CarbonInterface ? $createdAt->toISOString() : null];
    }
}
