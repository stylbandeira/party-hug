<?php

namespace Tests\Feature\Product;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

final class ProductManagementEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_company_can_create_and_list_products(): void
    {
        Sanctum::actingAs(User::factory()->company()->create());
        $this->postJson('/api/products', ['name' => 'Água', 'price' => '5.50'])
            ->assertCreated()->assertJsonPath('data.name', 'Água')->assertJsonPath('data.source', 'manual');
        $this->getJson('/api/products')->assertOk()->assertJsonPath('data.0.price', '5.50');
    }

    public function test_company_can_import_csv_and_repeat_it_without_duplicates(): void
    {
        Sanctum::actingAs(User::factory()->company()->create());
        $csv = "nome;descrição;preço;status\nÁgua;Sem gás;5,50;ativo\nDrink;;20,00;inativo\n";
        foreach ([1, 2] as $attempt) {
            $response = $this->post('/api/products/import', ['file' => UploadedFile::fake()->createWithContent('products.csv', $csv)]);
            $response->assertOk()->assertJsonPath('data.errors', []);
        }
        $this->assertDatabaseCount('products', 2);
        $this->assertSame('5.50', Product::query()->where('name', 'Água')->firstOrFail()->price);
    }
}
