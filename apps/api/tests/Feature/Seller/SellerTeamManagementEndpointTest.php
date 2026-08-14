<?php

namespace Tests\Feature\Seller;

use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

final class SellerTeamManagementEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_company_invites_registered_seller_and_duplicate_pending_invitation_is_rejected(): void
    {
        $company = User::factory()->company()->create();
        $seller = User::factory()->seller()->create(['email' => 'seller@example.com']);
        Sanctum::actingAs($company);
        $response = $this->postJson('/api/team/invitations', ['email' => 'SELLER@example.com'])->assertCreated()->assertJsonPath('data.status', 'pending')->assertJsonPath('data.seller.id', $seller->id);
        $this->assertDatabaseHas('notifications', ['notifiable_id' => $seller->id]);
        $this->postJson('/api/team/invitations', ['email' => 'seller@example.com'])->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->assertDatabaseCount('seller_invitations', 1);
    }

    public function test_invitation_survives_account_creation_and_only_invited_seller_can_accept(): void
    {
        $company = User::factory()->company()->create();
        Sanctum::actingAs($company);
        $id = $this->postJson('/api/team/invitations', ['email' => 'new@example.com'])->assertCreated()->json('data.id');
        $this->postJson('/api/register', ['name' => 'Nova Vendedora', 'email' => 'new@example.com', 'user_type' => 'seller', 'cpf' => '93541134780', 'password' => 'Password1!', 'password_confirmation' => 'Password1!'])->assertCreated();
        $seller = User::query()->where('email', 'new@example.com')->firstOrFail();
        Sanctum::actingAs(User::factory()->seller()->create());
        $this->patchJson("/api/seller/invitations/{$id}", ['response' => 'accepted'])->assertForbidden();
        Sanctum::actingAs($seller);
        $this->patchJson("/api/seller/invitations/{$id}", ['response' => 'accepted'])->assertOk()->assertJsonPath('data.status', 'accepted');
        $this->patchJson("/api/seller/invitations/{$id}", ['response' => 'rejected'])->assertUnprocessable();
        $this->assertDatabaseHas('company_seller', ['company_id' => $company->id, 'seller_id' => $seller->id, 'is_active' => true]);
    }

    public function test_seller_can_reject_and_company_can_cancel_pending_invitation(): void
    {
        $company = User::factory()->company()->create();
        $seller = User::factory()->seller()->create();
        Sanctum::actingAs($company);
        $rejected = $this->postJson('/api/team/invitations', ['email' => $seller->email])->json('data.id');
        Sanctum::actingAs($seller);
        $this->patchJson("/api/seller/invitations/{$rejected}", ['response' => 'rejected'])->assertOk()->assertJsonPath('data.status', 'rejected');
        $this->assertDatabaseMissing('company_seller', ['company_id' => $company->id, 'seller_id' => $seller->id]);
        $other = User::factory()->seller()->create();
        Sanctum::actingAs($company);
        $pending = $this->postJson('/api/team/invitations', ['email' => $other->email])->json('data.id');
        $this->deleteJson("/api/team/invitations/{$pending}")->assertNoContent();
        $this->assertDatabaseHas('seller_invitations', ['id' => $pending, 'status' => 'cancelled']);
    }

    public function test_only_active_collaborators_are_assigned_and_seller_sees_only_assigned_events(): void
    {
        $company = User::factory()->company()->create();
        $seller = User::factory()->seller()->create();
        $other = User::factory()->seller()->create();
        $event = Event::factory()->for($company, 'creator')->create();
        $hidden = Event::factory()->for($company, 'creator')->create();
        Sanctum::actingAs($company);
        $invitation = $this->postJson('/api/team/invitations', ['email' => $seller->email])->json('data.id');
        Sanctum::actingAs($seller);
        $this->patchJson("/api/seller/invitations/{$invitation}", ['response' => 'accepted'])->assertOk();
        Sanctum::actingAs($company);
        $this->postJson("/api/events/{$event->id}/sellers", ['seller_ids' => [$other->id]])->assertUnprocessable();
        $this->postJson("/api/events/{$event->id}/sellers", ['seller_ids' => [$seller->id]])->assertOk();
        $this->postJson("/api/events/{$event->id}/sellers", ['seller_ids' => [$seller->id]])->assertOk();
        $this->assertDatabaseCount('event_seller_assignments', 1);
        Sanctum::actingAs($seller);
        $this->getJson('/api/seller/events')->assertOk()->assertJsonFragment(['id' => $event->id])->assertJsonMissing(['id' => $hidden->id]);
        Sanctum::actingAs($company);
        $this->deleteJson("/api/events/{$event->id}/sellers/{$seller->id}")->assertNoContent();
    }

    public function test_event_invitation_assigns_automatically_only_after_acceptance(): void
    {
        $company = User::factory()->company()->create();
        $seller = User::factory()->seller()->create();
        $event = Event::factory()->for($company, 'creator')->create();
        Sanctum::actingAs($company);
        $id = $this->postJson("/api/events/{$event->id}/sellers/invite", ['email' => $seller->email])->assertCreated()->assertJsonPath('data.event.id', $event->id)->json('data.id');
        $this->assertDatabaseMissing('event_seller_assignments', ['event_id' => $event->id, 'seller_id' => $seller->id]);
        Sanctum::actingAs($seller);
        $this->patchJson("/api/seller/invitations/{$id}", ['response' => 'accepted'])->assertOk();
        $this->assertDatabaseHas('event_seller_assignments', ['event_id' => $event->id, 'seller_id' => $seller->id, 'is_active' => true]);
    }
}
