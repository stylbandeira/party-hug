<?php

namespace Tests\Unit\Auth;

use App\Actions\Auth\LoginAction;
use App\Actions\Auth\RegisterUserAction;
use App\DTOs\Auth\LoginData;
use App\DTOs\Auth\RegisterUserData;
use App\Enums\UserType;
use App\Models\User;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthActionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_action_creates_a_normalized_user_without_http_dependencies(): void
    {
        $user = app(RegisterUserAction::class)->execute(new RegisterUserData(
            name: '  Cliente Party Hug  ',
            email: 'CLIENTE@PARTYHUG.TEST',
            password: 'StrongPassword1',
            userType: UserType::Client,
            cpf: '111.444.777-35',
        ));

        $this->assertSame('Cliente Party Hug', $user->name);
        $this->assertSame('cliente@partyhug.test', $user->email);
        $this->assertSame('11144477735', $user->cpf);
        $this->assertSame(UserType::Client, $user->user_type);
    }

    public function test_login_action_returns_an_active_user_for_valid_credentials(): void
    {
        $user = User::factory()->company()->create([
            'email' => 'company@partyhug.test',
            'password' => 'StrongPassword1',
        ]);

        $session = app(LoginAction::class)->execute(new LoginData(
            email: ' COMPANY@PARTYHUG.TEST ',
            password: 'StrongPassword1',
        ));

        $this->assertTrue($session->user->is($user));
        $this->assertNotSame('', $session->token);
        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_login_action_rejects_invalid_credentials(): void
    {
        User::factory()->client()->create(['email' => 'client@partyhug.test']);

        $this->expectException(AuthenticationException::class);

        app(LoginAction::class)->execute(new LoginData(
            email: 'client@partyhug.test',
            password: 'invalid-password',
        ));
    }

    public function test_login_action_rejects_inactive_users(): void
    {
        User::factory()->client()->inactive()->create([
            'email' => 'inactive@partyhug.test',
            'password' => 'StrongPassword1',
        ]);

        $this->expectException(AuthenticationException::class);

        app(LoginAction::class)->execute(new LoginData(
            email: 'inactive@partyhug.test',
            password: 'StrongPassword1',
        ));
    }
}
