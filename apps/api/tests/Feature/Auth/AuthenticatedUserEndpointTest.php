<?php

namespace Tests\Feature\Auth;

use App\Authorization\WebPermissions;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AuthenticatedUserEndpointTest extends TestCase
{
    use RefreshDatabase;

    /** @param array<string, string|null> $attributes */
    #[DataProvider('profiles')]
    public function test_returns_authenticated_user_and_profile_specific_data(
        string $factoryState,
        array $attributes,
        array $expectedProfile,
    ): void {
        $user = User::factory()->{$factoryState}()->create($attributes);
        $token = $user->createToken('me-endpoint')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonPath('data.user.email', $user->email)
            ->assertJsonPath('data.user_type', $factoryState)
            ->assertJsonPath('data.permissions', WebPermissions::for($user->user_type))
            ->assertJsonPath('data.profile', $expectedProfile)
            ->assertJsonMissingPath('data.user.password');
    }

    /** @return iterable<string, array{string, array<string, string|null>, array<string, string|null>}> */
    public static function profiles(): iterable
    {
        yield 'admin' => ['admin', [
            'cpf' => '529.982.247-25',
            'phone' => '(81) 99999-1001',
        ], [
            'cpf' => '52998224725',
            'phone' => '(81) 99999-1001',
        ]];

        yield 'client' => ['client', [
            'cpf' => '529.982.247-25',
            'phone' => null,
        ], [
            'cpf' => '52998224725',
            'phone' => null,
        ]];

        yield 'company' => ['company', [
            'cpf' => null,
            'cnpj' => '04.252.011/0001-10',
            'phone' => '(81) 3333-1001',
        ], [
            'cpf' => null,
            'cnpj' => '04252011000110',
            'phone' => '(81) 3333-1001',
        ]];
    }

    public function test_requires_authentication(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
    }
}
