<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiResourceContractTest extends TestCase
{
    use RefreshDatabase;

    public function test_health_uses_the_standard_data_envelope(): void
    {
        $this->getJson('/api/health')
            ->assertOk()
            ->assertJsonStructure(['data' => ['service', 'status', 'timestamp']])
            ->assertJsonPath('data.service', 'party-hug-api')
            ->assertJsonPath('data.status', 'ok');
    }

    public function test_legacy_authenticated_user_route_uses_a_resource_envelope(): void
    {
        $user = User::factory()->client()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonMissingPath('data.password');
    }

    public function test_errors_use_message_and_optional_validation_errors(): void
    {
        $this->getJson('/api/profile')
            ->assertUnauthorized()
            ->assertJsonStructure(['message']);

        $user = User::factory()->client()->create();
        Sanctum::actingAs($user);

        $this->patchJson('/api/profile', ['cpf' => 'invalid'])
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['cpf']]);
    }
}
