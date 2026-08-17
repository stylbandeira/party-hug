<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class RegisterEndpointTest extends TestCase
{
    use RefreshDatabase;

    /** @return iterable<string, array{array<string, string>, string, string|null}> */
    public static function validProfiles(): iterable
    {
        yield 'admin with CPF' => [
            ['user_type' => 'admin', 'cpf' => '529.982.247-25'],
            '52998224725',
            null,
        ];
        yield 'client with CPF' => [
            ['user_type' => 'client', 'cpf' => '111.444.777-35'],
            '11144477735',
            null,
        ];
        yield 'seller with CPF' => [
            ['user_type' => 'seller', 'cpf' => '529.982.247-25'],
            '52998224725',
            null,
        ];
        yield 'company with CPF' => [
            ['user_type' => 'company', 'cpf' => '529.982.247-25'],
            '52998224725',
            null,
        ];
        yield 'company with CNPJ' => [
            ['user_type' => 'company', 'cnpj' => '11.222.333/0001-81'],
            null,
            '11222333000181',
        ];
    }

    /** @param array<string, string> $profileData */
    #[DataProvider('validProfiles')]
    public function test_registers_each_supported_profile(
        array $profileData,
        ?string $expectedCpf,
        ?string $expectedCnpj,
    ): void {
        $payload = [
            'name' => 'Pessoa Party Hug',
            'email' => strtoupper($profileData['user_type']).'@PARTYHUG.TEST',
            'password' => 'Password1!',
            'password_confirmation' => 'Password1!',
            ...$profileData,
        ];

        $response = $this->postJson('/api/register', $payload);

        $response
            ->assertCreated()
            ->assertJsonPath('data.name', 'Pessoa Party Hug')
            ->assertJsonPath('data.email', $profileData['user_type'].'@partyhug.test')
            ->assertJsonPath('data.user_type', $profileData['user_type'])
            ->assertJsonPath('data.cpf', $expectedCpf)
            ->assertJsonPath('data.cnpj', $expectedCnpj)
            ->assertJsonPath('data.status', 'active')
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'name',
                    'email',
                    'user_type',
                    'cpf',
                    'cnpj',
                    'phone',
                    'status',
                    'created_at',
                    'updated_at',
                ],
            ])
            ->assertJsonMissingPath('data.password');

        $this->assertDatabaseHas('users', [
            'email' => $profileData['user_type'].'@partyhug.test',
            'user_type' => $profileData['user_type'],
            'cpf' => $expectedCpf,
            'cnpj' => $expectedCnpj,
        ]);

        $user = User::query()->where('email', $profileData['user_type'].'@partyhug.test')->firstOrFail();
        $this->assertTrue(Hash::check('Password1!', $user->password));
    }

    /** @return iterable<string, array{array<string, string>, string}> */
    public static function invalidProfileDocuments(): iterable
    {
        yield 'admin without CPF' => [['user_type' => 'admin'], 'cpf'];
        yield 'client with only CNPJ' => [
            ['user_type' => 'client', 'cnpj' => '11.222.333/0001-81'],
            'cpf',
        ];
        yield 'company without CPF or CNPJ' => [['user_type' => 'company'], 'cnpj'];
    }

    /** @param array<string, string> $profileData */
    #[DataProvider('invalidProfileDocuments')]
    public function test_rejects_profiles_without_the_required_document(
        array $profileData,
        string $invalidField,
    ): void {
        $response = $this->postJson('/api/register', [
            'name' => 'Pessoa Party Hug',
            'email' => 'person@partyhug.test',
            'password' => 'Password1!',
            'password_confirmation' => 'Password1!',
            ...$profileData,
        ]);

        $response->assertUnprocessable()->assertJsonValidationErrors($invalidField);
        $this->assertDatabaseCount('users', 0);
    }

    public function test_rejects_a_duplicated_email(): void
    {
        User::factory()->client()->create(['email' => 'client@partyhug.test']);

        $this->postJson('/api/register', $this->validClientPayload([
            'email' => ' CLIENT@PARTYHUG.TEST ',
        ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');

        $this->assertDatabaseCount('users', 1);
    }

    /** @return iterable<string, array{array<string, string>, string}> */
    public static function invalidRegistrationData(): iterable
    {
        yield 'invalid CPF' => [['cpf' => '529.982.247-24'], 'cpf'];
        yield 'invalid CNPJ' => [[
            'user_type' => 'company',
            'cpf' => '',
            'cnpj' => '11.222.333/0001-80',
        ], 'cnpj'];
        yield 'weak password' => [[
            'password' => 'password',
            'password_confirmation' => 'password',
        ], 'password'];
    }

    /** @param array<string, string> $overrides */
    #[DataProvider('invalidRegistrationData')]
    public function test_rejects_invalid_documents_and_weak_passwords(array $overrides, string $field): void
    {
        $this->postJson('/api/register', $this->validClientPayload($overrides))
            ->assertUnprocessable()
            ->assertJsonValidationErrors($field);

        $this->assertDatabaseCount('users', 0);
    }

    /**
     * @param  array<string, string>  $overrides
     * @return array<string, string>
     */
    private function validClientPayload(array $overrides = []): array
    {
        return [
            'name' => 'Cliente Party Hug',
            'email' => 'client@partyhug.test',
            'password' => 'Password1!',
            'password_confirmation' => 'Password1!',
            'user_type' => 'client',
            'cpf' => '529.982.247-25',
            ...$overrides,
        ];
    }
}
