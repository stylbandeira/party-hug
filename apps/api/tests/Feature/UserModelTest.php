<?php

namespace Tests\Feature;

use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class UserModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_documents_are_normalized_before_persistence(): void
    {
        $user = User::factory()->company()->create([
            'cpf' => '529.982.247-25',
            'rg' => '12.345.678-9',
            'cnpj' => '11.222.333/0001-81',
        ]);

        $this->assertSame('52998224725', $user->getRawOriginal('cpf'));
        $this->assertSame('123456789', $user->getRawOriginal('rg'));
        $this->assertSame('11222333000181', $user->getRawOriginal('cnpj'));
    }

    public function test_user_type_and_status_are_cast_to_enums(): void
    {
        $user = User::factory()->admin()->inactive()->create();

        $this->assertSame(UserType::Admin, $user->user_type);
        $this->assertSame(UserStatus::Inactive, $user->status);
    }

    public function test_admin_seller_and_client_require_cpf(): void
    {
        foreach ([UserType::Admin, UserType::Seller, UserType::Client] as $type) {
            try {
                User::factory()->create(['user_type' => $type, 'cpf' => null]);
                $this->fail("A {$type->value} user without CPF was persisted.");
            } catch (InvalidArgumentException $exception) {
                $this->assertSame('CPF is required for admin, seller and client users.', $exception->getMessage());
            }
        }
    }

    public function test_company_requires_cpf_or_cnpj(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('CPF or CNPJ is required for company users.');

        User::factory()->company()->create(['cpf' => null, 'cnpj' => null]);
    }

    public function test_seed_creates_each_user_profile(): void
    {
        $this->seed(DatabaseSeeder::class);

        foreach (UserType::cases() as $type) {
            $this->assertDatabaseHas('users', ['user_type' => $type->value]);
        }
    }
}
