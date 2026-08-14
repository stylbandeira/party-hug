<?php

namespace App\Actions\Seller;

use App\Enums\SellerInvitationStatus;
use App\Enums\UserType;
use App\Models\CompanySeller;
use App\Models\Event;
use App\Models\EventSellerAssignment;
use App\Models\SellerInvitation;
use App\Models\User;
use App\Notifications\SellerInvitationReceived;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class ManageSellerTeamAction
{
    public function invite(User $company, User $sender, string $email, ?Event $event = null): SellerInvitation
    {
        return DB::transaction(function () use ($company, $sender, $email, $event): SellerInvitation {
            if ($event && (int) $event->created_by !== (int) $company->getKey()) {
                abort(404);
            }
            $existing = SellerInvitation::query()->where('company_id', $company->getKey())->where('email', $email)->where('status', SellerInvitationStatus::Pending)->lockForUpdate()->first();
            if ($existing) {
                if ($event && ! $existing->event_id) {
                    $existing->update(['event_id' => $event->getKey()]);

                    return $existing->fresh(['company', 'seller', 'sender', 'event']);
                }
                throw ValidationException::withMessages(['email' => 'Já existe um convite pendente para este vendedor.']);
            }
            $seller = User::query()->where('email', $email)->first();
            if ($seller && $seller->getAttribute('user_type') !== UserType::Seller) {
                throw ValidationException::withMessages(['email' => 'O usuário cadastrado com este e-mail não possui perfil de vendedor.']);
            }
            $invitation = SellerInvitation::query()->create(['company_id' => $company->getKey(), 'seller_id' => $seller?->getKey(), 'sender_id' => $sender->getKey(), 'event_id' => $event?->getKey(), 'email' => $email, 'status' => SellerInvitationStatus::Pending, 'expires_at' => now()->addDays(14)]);
            $invitation->load(['company', 'seller', 'sender', 'event']);
            $seller?->notify(new SellerInvitationReceived($invitation));

            return $invitation;
        });
    }

    public function respond(User $seller, SellerInvitation $invitation, string $response): SellerInvitation
    {
        return DB::transaction(function () use ($seller, $invitation, $response): SellerInvitation {
            $invitation = SellerInvitation::query()->lockForUpdate()->findOrFail($invitation->getKey());
            if ((int) $invitation->seller_id !== (int) $seller->getKey() || mb_strtolower($invitation->email) !== mb_strtolower($seller->email)) {
                abort(403);
            }
            if ($invitation->getAttribute('status') !== SellerInvitationStatus::Pending) {
                throw ValidationException::withMessages(['invitation' => 'Este convite já foi respondido.']);
            }
            $expiresAt = $invitation->getAttribute('expires_at');
            if ($expiresAt instanceof CarbonInterface && $expiresAt->isPast()) {
                $invitation->update(['status' => SellerInvitationStatus::Expired]);
                throw ValidationException::withMessages(['invitation' => 'Este convite expirou.']);
            }
            $status = SellerInvitationStatus::from($response);
            $invitation->update(['status' => $status, 'responded_at' => now()]);
            if ($status === SellerInvitationStatus::Accepted) {
                CompanySeller::query()->updateOrCreate(['company_id' => $invitation->company_id, 'seller_id' => $seller->getKey()], ['invitation_id' => $invitation->getKey(), 'added_by' => $invitation->sender_id, 'is_active' => true, 'removed_at' => null]);
                if ($invitation->event_id) {
                    EventSellerAssignment::query()->updateOrCreate(['event_id' => $invitation->event_id, 'seller_id' => $seller->getKey()], ['assigned_by' => $invitation->sender_id, 'is_active' => true, 'removed_at' => null]);
                }
            }

            return $invitation->fresh(['company', 'seller', 'sender', 'event']);
        });
    }

    public function cancel(User $company, SellerInvitation $invitation): void
    {
        if ((int) $invitation->company_id !== (int) $company->getKey()) {
            abort(404);
        }
        if ($invitation->getAttribute('status') !== SellerInvitationStatus::Pending) {
            throw ValidationException::withMessages(['invitation' => 'Somente convites pendentes podem ser cancelados.']);
        }
        $invitation->update(['status' => SellerInvitationStatus::Cancelled, 'cancelled_at' => now()]);
    }

    public function removeCollaborator(User $company, User $seller): void
    {
        $membership = CompanySeller::query()->where(['company_id' => $company->getKey(), 'seller_id' => $seller->getKey(), 'is_active' => true])->firstOrFail();
        DB::transaction(function () use ($membership, $company, $seller): void {
            $membership->update(['is_active' => false, 'removed_at' => now()]);
            EventSellerAssignment::query()->where('seller_id', $seller->getKey())->where('is_active', true)->whereHas('event', fn ($query) => $query->where('created_by', $company->getKey())->where('starts_at', '>', now()))->update(['is_active' => false, 'removed_at' => now()]);
        });
    }

    public function assign(User $company, Event $event, array $sellerIds): void
    {
        if ((int) $event->created_by !== (int) $company->getKey()) {
            abort(404);
        }
        $valid = CompanySeller::query()->where('company_id', $company->getKey())->where('is_active', true)->whereIn('seller_id', $sellerIds)->count();
        if ($valid !== count($sellerIds)) {
            throw ValidationException::withMessages(['seller_ids' => 'Apenas colaboradores aceitos e ativos podem ser atribuídos.']);
        }
        foreach ($sellerIds as $sellerId) {
            EventSellerAssignment::query()->updateOrCreate(['event_id' => $event->getKey(), 'seller_id' => $sellerId], ['assigned_by' => $company->getKey(), 'is_active' => true, 'removed_at' => null]);
        }
    }

    public function unassign(User $company, Event $event, User $seller): void
    {
        if ((int) $event->created_by !== (int) $company->getKey()) {
            abort(404);
        }
        EventSellerAssignment::query()->where(['event_id' => $event->getKey(), 'seller_id' => $seller->getKey(), 'is_active' => true])->firstOrFail()->update(['is_active' => false, 'removed_at' => now()]);
    }

    public function linkPendingInvitations(User $seller): void
    {
        if ($seller->getAttribute('user_type') !== UserType::Seller) {
            return;
        }
        SellerInvitation::query()->whereNull('seller_id')->where('email', mb_strtolower($seller->email))->where('status', SellerInvitationStatus::Pending)->update(['seller_id' => $seller->getKey()]);
        SellerInvitation::query()->where('seller_id', $seller->getKey())->where('status', SellerInvitationStatus::Pending)->with('company')->get()->each(fn (SellerInvitation $invitation) => $seller->notify(new SellerInvitationReceived($invitation)));
    }
}
