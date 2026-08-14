<?php

namespace Tests\Feature\Company;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

final class CompanyManagementEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_list_and_deactivate_a_company(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());
        $company = $this->postJson('/api/companies', [
            'name' => 'Casa de Eventos', 'email' => 'casa@example.com', 'cnpj' => '11.222.333/0001-81',
            'password' => 'Password1!', 'password_confirmation' => 'Password1!',
        ])->assertCreated()->assertJsonPath('data.user_type', 'company')->json('data');

        $this->getJson('/api/companies')->assertOk()->assertJsonCount(1, 'data');
        $this->patchJson('/api/companies/'.$company['id'], [
            'name' => $company['name'], 'email' => $company['email'], 'cnpj' => $company['cnpj'], 'status' => 'inactive',
        ])->assertOk()->assertJsonPath('data.status', 'inactive');
    }

    public function test_company_cannot_manage_other_companies_and_admin_cannot_operate_products(): void
    {
        Sanctum::actingAs(User::factory()->company()->create());
        $this->getJson('/api/companies')->assertForbidden();
        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson('/api/products')->assertForbidden();
    }
}
