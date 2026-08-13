<?php

namespace Tests\Feature\Profile;

use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class UpdateProfileEndpointTest extends TestCase
{
    use RefreshDatabase;

    #[DataProvider('personalProfiles')]
    public function test_admin_and_client_can_update_personal_profile(string $profile): void
    {
        $user = User::factory()->{$profile}()->create(['email' => "old-{$profile}@partyhug.test"]);
        Sanctum::actingAs($user);

        $this->patchJson('/api/profile', [
            'name' => '  Perfil Atualizado  ',
            'email' => " NEW-{$profile}@PARTYHUG.TEST ",
            'cpf' => '529.982.247-25',
            'phone' => '(81) 99999-0000',
        ])
            ->assertOk()
            ->assertJsonPath('data.user.name', 'Perfil Atualizado')
            ->assertJsonPath('data.user.email', "new-{$profile}@partyhug.test")
            ->assertJsonPath('data.user_type', $profile)
            ->assertJsonPath('data.profile.cpf', '52998224725')
            ->assertJsonPath('data.profile.phone', '(81) 99999-0000');

        $this->assertDatabaseHas('users', ['id' => $user->id, 'cpf' => '52998224725']);
    }

    /** @return iterable<string, array{string}> */
    public static function personalProfiles(): iterable
    {
        yield 'admin' => ['admin'];
        yield 'client' => ['client'];
    }

    public function test_company_can_update_using_cnpj_without_cpf(): void
    {
        $user = User::factory()->company()->create();
        Sanctum::actingAs($user);

        $this->patchJson('/api/profile', ['cnpj' => '04.252.011/0001-10'])
            ->assertOk()
            ->assertJsonPath('data.profile.cpf', null)
            ->assertJsonPath('data.profile.cnpj', '04252011000110');
    }

    public function test_partial_update_preserves_fields_not_sent(): void
    {
        $user = User::factory()->client()->create(['name' => 'Nome antigo', 'phone' => '81999990000']);
        Sanctum::actingAs($user);

        $this->patchJson('/api/profile', ['name' => 'Novo nome'])
            ->assertOk()
            ->assertJsonPath('data.user.name', 'Novo nome')
            ->assertJsonPath('data.user.email', $user->email)
            ->assertJsonPath('data.profile.phone', '81999990000');
    }

    public function test_update_validates_documents_uniqueness_and_profile_requirements(): void
    {
        User::factory()->client()->create(['cpf' => '52998224725']);
        $client = User::factory()->client()->create();
        Sanctum::actingAs($client);

        $this->patchJson('/api/profile', ['cpf' => '529.982.247-25'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['cpf']);

        $this->patchJson('/api/profile', ['cpf' => null])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['cpf']);

        $this->patchJson('/api/profile', ['cnpj' => '04.252.011/0001-10'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['cnpj']);
    }

    public function test_update_does_not_allow_authentication_or_profile_fields_to_change(): void
    {
        $user = User::factory()->client()->create();
        Sanctum::actingAs($user);

        $this->patchJson('/api/profile', [
            'user_type' => UserType::Admin->value,
            'status' => UserStatus::Inactive->value,
            'password' => 'AnotherPassword@123',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['user_type', 'status', 'password']);
    }

    public function test_update_requires_authentication(): void
    {
        $this->patchJson('/api/profile', ['name' => 'Sem sessão'])->assertUnauthorized();
    }
}
