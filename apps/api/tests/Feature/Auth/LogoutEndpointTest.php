<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class LogoutEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_revokes_only_the_token_used_by_the_current_session(): void
    {
        $user = User::factory()->client()->create();
        $currentToken = $user->createToken('current-device');
        $otherToken = $user->createToken('other-device');

        $this->withToken($currentToken->plainTextToken)
            ->postJson('/api/logout')
            ->assertNoContent();

        $this->assertDatabaseMissing('personal_access_tokens', ['id' => $currentToken->accessToken->getKey()]);
        $this->assertDatabaseHas('personal_access_tokens', ['id' => $otherToken->accessToken->getKey()]);

        Auth::forgetGuards();
        $this->withToken($currentToken->plainTextToken)->getJson('/api/user')->assertUnauthorized();
        Auth::forgetGuards();
        $this->withToken($otherToken->plainTextToken)->getJson('/api/user')->assertOk();
    }

    public function test_requires_authentication(): void
    {
        $this->postJson('/api/logout')->assertUnauthorized();
    }
}
