<?php

namespace Tests\Feature;

use App\Enums\ProductStatus;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class ProductModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_product_casts_price_without_float_conversion_and_status_to_enum(): void
    {
        $product = Product::factory()->create(['price' => '19.90']);

        $this->assertSame('19.90', $product->price);
        $this->assertSame(ProductStatus::Active, $product->status);
    }

    public function test_product_can_be_inactive(): void
    {
        $this->assertSame(ProductStatus::Inactive, Product::factory()->inactive()->create()->status);
    }

    public function test_product_rejects_negative_price(): void
    {
        $this->expectException(InvalidArgumentException::class);

        Product::factory()->create(['price' => '-0.01']);
    }
}
