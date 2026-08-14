<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use RuntimeException;
use Tests\TestCase;

final class RegisterEstablishmentEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_registers_an_active_company_with_normalized_document_and_secure_password(): void
    {
        $this->postJson('/api/establishments/register', $this->payload())
            ->assertCreated()
            ->assertJsonPath('data.name', 'Clube Aurora')
            ->assertJsonPath('data.user_type', 'company')
            ->assertJsonPath('data.cnpj', '11222333000181')
            ->assertJsonPath('data.status', 'active');

        $company = User::query()->sole();
        $this->assertSame('Marina Lima', $company->responsible_name);
        $this->assertTrue(Hash::check('PartyHug1!', $company->password));
    }

    public function test_accepts_cpf_for_an_individual_establishment(): void
    {
        $payload = $this->payload([
            'document_type' => 'cpf',
            'cpf' => '529.982.247-25',
        ]);
        unset($payload['cnpj']);

        $this->postJson('/api/establishments/register', $payload)
            ->assertCreated()
            ->assertJsonPath('data.cpf', '52998224725');
    }

    public function test_rejects_duplicates_invalid_documents_weak_passwords_and_missing_terms(): void
    {
        User::factory()->company()->create(['email' => 'contato@aurora.test']);

        $this->postJson('/api/establishments/register', $this->payload([
            'email' => ' CONTATO@AURORA.TEST ',
            'cnpj' => '11.222.333/0001-80',
            'password' => 'weak',
            'password_confirmation' => 'weak',
            'terms_accepted' => false,
        ]))->assertUnprocessable()->assertJsonValidationErrors(['email', 'cnpj', 'password', 'terms_accepted']);

        $this->assertDatabaseCount('users', 1);
    }

    public function test_rolls_back_when_creation_fails(): void
    {
        User::created(static fn () => throw new RuntimeException('Simulated downstream failure'));

        $this->withoutExceptionHandling();
        try {
            $this->postJson('/api/establishments/register', $this->payload());
        } catch (RuntimeException) {
            $this->assertDatabaseCount('users', 0);
        }
    }

    /** @param array<string, mixed> $overrides */
    private function payload(array $overrides = []): array
    {
        return [
            'establishment_name' => 'Clube Aurora',
            'responsible_name' => 'Marina Lima',
            'email' => 'contato@aurora.test',
            'phone' => '(81) 99999-0000',
            'document_type' => 'cnpj',
            'cnpj' => '11.222.333/0001-81',
            'password' => 'PartyHug1!',
            'password_confirmation' => 'PartyHug1!',
            'terms_accepted' => true,
            ...$overrides,
        ];
    }
}
