<?php

namespace Tests\Feature\Profile;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ShowProfileEndpointTest extends TestCase
{
    use RefreshDatabase;

    #[DataProvider('profiles')]
    public function test_authenticated_user_can_consult_profile(string $profile): void
    {
        $user = User::factory()->{$profile}()->create();
        Sanctum::actingAs($user);

        $response = $this->getJson('/api/profile')
            ->assertOk()
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonPath('data.user.name', $user->name)
            ->assertJsonPath('data.user.email', $user->email)
            ->assertJsonPath('data.user_type', $profile)
            ->assertJsonMissingPath('data.user.password');

        if ($profile === 'company') {
            $response->assertJsonStructure(['data' => ['profile' => ['cpf', 'cnpj', 'phone']]]);
        } else {
            $response->assertJsonStructure(['data' => ['profile' => ['cpf', 'phone']]]);
        }
    }

    /** @return iterable<string, array{string}> */
    public static function profiles(): iterable
    {
        yield 'admin' => ['admin'];
        yield 'company' => ['company'];
        yield 'client' => ['client'];
    }

    public function test_profile_requires_authentication(): void
    {
        $this->getJson('/api/profile')->assertUnauthorized();
    }
}
