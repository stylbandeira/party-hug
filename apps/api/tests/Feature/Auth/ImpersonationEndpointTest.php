<?php

namespace Tests\Feature\Auth;

use App\Models\Event;
use App\Models\ImpersonationSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ImpersonationEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_start_use_and_stop_a_company_context(): void
    {
        $admin = User::factory()->admin()->create();
        $company = User::factory()->company()->create();
        $token = $admin->createToken('test-web')->plainTextToken;

        $this->withToken($token)->withHeader('User-Agent', 'Party Hug Test Browser')
            ->postJson('/api/impersonation', ['company_id' => $company->id])
            ->assertOk()->assertJsonPath('data.active', true)->assertJsonPath('data.company.id', $company->id);

        Event::factory()->create(['name' => 'Evento representado', 'created_by' => $company->id]);
        Event::factory()->create(['name' => 'Evento de outra empresa']);

        $this->withToken($token)->getJson('/api/events')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Evento representado');

        $this->withToken($token)->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.user.id', $company->id)
            ->assertJsonPath('data.real_user.id', $admin->id)
            ->assertJsonPath('data.user_type', 'company')
            ->assertJsonPath('data.impersonation.active', true)
            ->assertJsonPath('data.impersonation.company.id', $company->id);

        $this->withToken($token)
            ->withServerVariables(['REMOTE_ADDR' => '198.51.100.20'])
            ->withHeader('User-Agent', 'Party Hug Exit Browser')
            ->deleteJson('/api/impersonation')->assertNoContent();

        $this->withToken($token)->getJson('/api/me')
            ->assertJsonPath('data.user.id', $admin->id)
            ->assertJsonPath('data.impersonation.active', false);

        $audit = ImpersonationSession::query()->sole();
        $this->assertSame($admin->id, $audit->actor_id);
        $this->assertSame($company->id, $audit->company_id);
        $this->assertSame('ended', $audit->status);
        $this->assertNotNull($audit->started_at);
        $this->assertNotNull($audit->ended_at);
        $this->assertSame('Party Hug Test Browser', $audit->start_user_agent);
        $this->assertSame('198.51.100.20', $audit->end_ip);
        $this->assertSame('Party Hug Exit Browser', $audit->end_user_agent);
    }

    public function test_company_cannot_impersonate_and_the_attempt_is_audited(): void
    {
        $actor = User::factory()->company()->create();
        $target = User::factory()->company()->create();
        $token = $actor->createToken('test-web')->plainTextToken;

        $this->withToken($token)->postJson('/api/impersonation', ['company_id' => $target->id])->assertForbidden();

        $this->assertDatabaseHas('impersonation_sessions', [
            'actor_id' => $actor->id,
            'company_id' => $target->id,
            'status' => 'denied',
        ]);
    }

    public function test_admin_cannot_impersonate_an_inactive_company(): void
    {
        $admin = User::factory()->admin()->create();
        $company = User::factory()->company()->inactive()->create();
        $token = $admin->createToken('test-web')->plainTextToken;

        $this->withToken($token)->postJson('/api/impersonation', ['company_id' => $company->id])->assertForbidden();
        $this->assertDatabaseHas('impersonation_sessions', ['actor_id' => $admin->id, 'company_id' => $company->id, 'status' => 'denied']);
    }

    public function test_logout_ends_the_active_impersonation_and_deletes_the_admin_token(): void
    {
        $admin = User::factory()->admin()->create();
        $company = User::factory()->company()->create();
        $token = $admin->createToken('test-web')->plainTextToken;
        $this->withToken($token)->postJson('/api/impersonation', ['company_id' => $company->id])->assertOk();

        $this->withToken($token)
            ->withServerVariables(['REMOTE_ADDR' => '203.0.113.42'])
            ->withHeader('User-Agent', 'Party Hug Logout Browser')
            ->postJson('/api/logout')->assertNoContent();

        $this->assertDatabaseHas('impersonation_sessions', [
            'actor_id' => $admin->id,
            'status' => 'ended',
            'end_ip' => '203.0.113.42',
            'end_user_agent' => 'Party Hug Logout Browser',
        ]);
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_starting_another_company_context_closes_the_previous_audit(): void
    {
        $admin = User::factory()->admin()->create();
        $firstCompany = User::factory()->company()->create();
        $secondCompany = User::factory()->company()->create();
        $token = $admin->createToken('test-web')->plainTextToken;

        $this->withToken($token)->postJson('/api/impersonation', ['company_id' => $firstCompany->id])->assertOk();
        $this->withToken($token)
            ->withServerVariables(['REMOTE_ADDR' => '192.0.2.15'])
            ->withHeader('User-Agent', 'Party Hug Switch Browser')
            ->postJson('/api/impersonation', ['company_id' => $secondCompany->id])->assertOk();

        $this->assertDatabaseHas('impersonation_sessions', [
            'actor_id' => $admin->id,
            'company_id' => $firstCompany->id,
            'status' => 'ended',
            'end_ip' => '192.0.2.15',
            'end_user_agent' => 'Party Hug Switch Browser',
        ]);
        $this->assertDatabaseHas('impersonation_sessions', [
            'actor_id' => $admin->id,
            'company_id' => $secondCompany->id,
            'status' => 'active',
        ]);
    }
}
