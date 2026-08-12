<?php

namespace Tests\Feature;

use App\Enums\ProductStatus;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ProductMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_products_table_has_the_expected_structure(): void
    {
        $this->assertTrue(Schema::hasColumns('products', [
            'id', 'name', 'description', 'price', 'status', 'created_at', 'updated_at',
        ]));
    }

    public function test_product_status_defaults_to_active(): void
    {
        $id = DB::table('products')->insertGetId([
            'name' => 'Água mineral',
            'description' => null,
            'price' => '8.00',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->assertSame(ProductStatus::Active->value, DB::table('products')->find($id)->status);
    }
}
