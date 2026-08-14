<?php

namespace App\Notifications;

use App\Models\SellerInvitation;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

final class SellerInvitationReceived extends Notification
{
    use Queueable;

    public function __construct(private readonly SellerInvitation $invitation) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $company = $this->invitation->company;

        return ['invitation_id' => $this->invitation->getKey(), 'company_id' => $this->invitation->getAttribute('company_id'), 'company_name' => $company instanceof User ? $company->getAttribute('name') : null, 'event_id' => $this->invitation->getAttribute('event_id')];
    }
}
