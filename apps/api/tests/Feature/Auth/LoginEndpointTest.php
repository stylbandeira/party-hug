<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class LoginEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_company_logs_in_and_receives_its_profile_permissions_and_sanctum_token(): void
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
            ->assertJsonPath('data.permissions', ['events.manage', 'products.manage', 'reports.view', 'profile.manage'])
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
                    'permissions',
                    'user' => ['id', 'name', 'email', 'user_type', 'phone', 'status'],
                ],
            ]);

        $token = $response->json('data.token');
        $this->assertIsString($token);
        $this->assertNotSame('', $token);
        $this->assertDatabaseHas('personal_access_tokens', [
            'tokenable_id' => $user->id,
            'tokenable_type' => User::class,
            'name' => 'party-hug-web',
        ]);

        $response->assertJsonMissingPath('data.user.password');

        $this->withToken($token)->getJson('/api/user')->assertOk()->assertJsonPath('data.id', $user->id);
    }

    public function test_admin_logs_in_and_receives_administrative_permissions(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@partyhug.test',
            'password' => 'Password1!',
        ]);

        $this->postJson('/api/login', [
            'email' => $admin->email,
            'password' => 'Password1!',
        ])->assertOk()
            ->assertJsonPath('data.profile', 'admin')
            ->assertJsonPath('data.permissions', ['companies.manage', 'sellers.manage', 'profile.manage'])
            ->assertJsonMissingPath('data.user.password');
    }

    public function test_client_registered_by_the_web_can_log_in_without_management_permissions(): void
    {
        $client = User::factory()->client()->create([
            'email' => 'client@partyhug.test',
            'password' => 'Password1!',
        ]);

        $this->postJson('/api/login', [
            'email' => $client->email,
            'password' => 'Password1!',
        ])->assertOk()
            ->assertJsonPath('data.profile', 'client')
            ->assertJsonPath('data.permissions', [])
            ->assertJsonPath('data.user.id', $client->id);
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

    public function test_rejects_an_active_profile_without_web_access(): void
    {
        $seller = User::factory()->seller()->create([
            'email' => 'seller@partyhug.test',
            'password' => 'Password1!',
        ]);

        $this->postJson('/api/login', [
            'email' => $seller->email,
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
