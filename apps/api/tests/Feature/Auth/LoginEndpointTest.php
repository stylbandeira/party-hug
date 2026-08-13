<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class LoginEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_logs_in_and_returns_user_profile_and_sanctum_token(): void
    {
        $user = User::factory()->company()->create([
            'name' => 'Empresa Party Hug',
            'email' => 'company@partyhug.test',
            'password' => 'Password1!',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => ' COMPANY@PARTYHUG.TEST ',
            'password' => 'Password1!',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('data.token_type', 'Bearer')
            ->assertJsonPath('data.profile', 'company')
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonPath('data.user.name', 'Empresa Party Hug')
            ->assertJsonPath('data.user.email', 'company@partyhug.test')
            ->assertJsonPath('data.user.user_type', 'company')
            ->assertJsonPath('data.user.status', 'active')
            ->assertJsonStructure([
                'data' => [
                    'token',
                    'token_type',
                    'profile',
                    'user' => ['id', 'name', 'email', 'user_type', 'phone', 'status'],
                ],
            ]);

        $token = $response->json('data.token');
        $this->assertIsString($token);
        $this->assertNotSame('', $token);
        $this->assertDatabaseHas('personal_access_tokens', [
            'tokenable_id' => $user->id,
            'tokenable_type' => User::class,
            'name' => 'party-hug-client',
        ]);

        $this->withToken($token)->getJson('/api/user')->assertOk()->assertJsonPath('data.id', $user->id);
    }

    /** @return iterable<string, array{string, string}> */
    public static function invalidCredentials(): iterable
    {
        yield 'wrong password' => ['client@partyhug.test', 'WrongPassword1!'];
        yield 'unknown email' => ['unknown@partyhug.test', 'Password1!'];
    }

    #[DataProvider('invalidCredentials')]
    public function test_rejects_invalid_credentials(string $email, string $password): void
    {
        User::factory()->client()->create([
            'email' => 'client@partyhug.test',
            'password' => 'Password1!',
        ]);

        $this->postJson('/api/login', compact('email', 'password'))->assertUnauthorized();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_rejects_an_inactive_user(): void
    {
        User::factory()->client()->inactive()->create([
            'email' => 'inactive@partyhug.test',
            'password' => 'Password1!',
        ]);

        $this->postJson('/api/login', [
            'email' => 'inactive@partyhug.test',
            'password' => 'Password1!',
        ])->assertUnauthorized();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_requires_email_and_password(): void
    {
        $this->postJson('/api/login')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }
}
