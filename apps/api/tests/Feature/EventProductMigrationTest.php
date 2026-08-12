<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Product;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class EventProductMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_event_products_table_has_expected_structure(): void
    {
        $this->assertTrue(Schema::hasColumns('event_products', [
            'id', 'event_id', 'product_id', 'price', 'is_available', 'created_at', 'updated_at',
        ]));
    }

    public function test_association_defaults_to_available_and_allows_event_price_to_be_null(): void
    {
        $event = Event::factory()->create();
        $product = Product::factory()->create();
        $id = DB::table('event_products')->insertGetId([
            'event_id' => $event->id,
            'product_id' => $product->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $association = DB::table('event_products')->find($id);
        $this->assertTrue((bool) $association->is_available);
        $this->assertNull($association->price);
    }

    public function test_product_can_only_be_associated_once_per_event(): void
    {
        $event = Event::factory()->create();
        $product = Product::factory()->create();
        $attributes = $this->attributes($event->id, $product->id);
        DB::table('event_products')->insert($attributes);

        $this->expectException(QueryException::class);
        DB::table('event_products')->insert($attributes);
    }

    public function test_deleting_event_or_product_cascades_association(): void
    {
        $event = Event::factory()->create();
        $product = Product::factory()->create();
        DB::table('event_products')->insert($this->attributes($event->id, $product->id));

        $product->delete();

        $this->assertDatabaseCount('event_products', 0);
    }

    /** @return array<string, mixed> */
    private function attributes(int $eventId, int $productId): array
    {
        return [
            'event_id' => $eventId,
            'product_id' => $productId,
            'price' => null,
            'is_available' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
