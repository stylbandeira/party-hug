<?php

namespace Tests\Feature\Auth;

use App\Enums\UserStatus;
use App\Models\Event;
use App\Models\EventSellerAssignment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class SellerAuthenticationEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_seller_logs_in_with_a_device_session_and_reads_linked_context(): void
    {
        $company = User::factory()->company()->create();
        $seller = User::factory()->seller()->create([
            'company_id' => $company->id,
            'email' => 'seller@partyhug.test',
            'password' => 'Password1!',
        ]);
        $event = Event::factory()->create(['created_by' => $company->id]);
        EventSellerAssignment::query()->create([
            'event_id' => $event->id,
            'seller_id' => $seller->id,
            'assigned_by' => $company->id,
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/seller/login', [
            'email' => ' SELLER@PARTYHUG.TEST ',
            'password' => 'Password1!',
            'device_name' => 'Pixel 9 - installation-123',
        ])->assertOk()
            ->assertJsonPath('data.profile', 'seller')
            ->assertJsonPath('data.permissions', ['sales.create', 'events.view'])
            ->assertJsonPath('data.user.id', $seller->id);

        $this->assertDatabaseHas('personal_access_tokens', [
            'tokenable_id' => $seller->id,
            'name' => 'party-hug-seller:Pixel 9 - installation-123',
        ]);

        $token = $response->json('data.token');
        $this->withToken($token)->getJson('/api/seller/establishments')
            ->assertOk()->assertJsonPath('data.0.id', $company->id);
        $this->withToken($token)->getJson('/api/seller/events')
            ->assertOk()->assertJsonPath('data.0.id', $event->id);
    }

    public function test_non_seller_profile_is_forbidden_and_does_not_receive_a_token(): void
    {
        $company = User::factory()->company()->create(['email' => 'company@partyhug.test', 'password' => 'Password1!']);

        $this->postJson('/api/seller/login', [
            'email' => $company->email,
            'password' => 'Password1!',
            'device_name' => 'iPhone',
        ])->assertForbidden();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_inactive_seller_cannot_log_in(): void
    {
        $seller = User::factory()->seller()->create([
            'email' => 'blocked@partyhug.test',
            'password' => 'Password1!',
            'status' => UserStatus::Inactive,
        ]);

        $this->postJson('/api/seller/login', [
            'email' => $seller->email,
            'password' => 'Password1!',
            'device_name' => 'Android',
        ])->assertUnauthorized();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_logout_revokes_only_the_current_device_token(): void
    {
        $seller = User::factory()->seller()->create();
        $current = $seller->createToken('party-hug-seller:current');
        $other = $seller->createToken('party-hug-seller:other');

        $this->withToken($current->plainTextToken)->postJson('/api/logout')->assertNoContent();

        $this->assertDatabaseMissing('personal_access_tokens', ['id' => $current->accessToken->id]);
        $this->assertDatabaseHas('personal_access_tokens', ['id' => $other->accessToken->id]);
    }
}
