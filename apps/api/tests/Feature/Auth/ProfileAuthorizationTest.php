<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class ProfileAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Route::middleware(['api', 'auth:sanctum', 'profile:admin'])
            ->get('/api/testing/admin-only', fn () => response()->json(['allowed' => true]));

        Route::middleware(['api', 'auth:sanctum', 'profile:admin,company'])
            ->get('/api/testing/management', fn () => response()->json(['allowed' => true]));
    }

    public function test_admin_can_access_an_administrative_endpoint(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->getJson('/api/testing/admin-only')
            ->assertOk()
            ->assertJsonPath('allowed', true);
    }

    public function test_client_cannot_access_an_administrative_endpoint(): void
    {
        $this->actingAs(User::factory()->client()->create())
            ->getJson('/api/testing/admin-only')
            ->assertForbidden()
            ->assertJsonPath('message', 'This action is unauthorized for your profile.');
    }

    public function test_middleware_accepts_more_than_one_profile(): void
    {
        $this->actingAs(User::factory()->company()->create())
            ->getJson('/api/testing/management')
            ->assertOk();

        $this->actingAs(User::factory()->client()->create())
            ->getJson('/api/testing/management')
            ->assertForbidden();
    }

    public function test_protected_endpoint_requires_authentication(): void
    {
        $this->getJson('/api/testing/admin-only')->assertUnauthorized();
    }
}
