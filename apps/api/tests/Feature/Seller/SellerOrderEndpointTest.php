<?php

namespace Tests\Feature\Seller;

use App\Enums\EventStatus;
use App\Enums\ProductStatus;
use App\Models\CompanySeller;
use App\Models\Event;
use App\Models\EventProduct;
use App\Models\EventSellerAssignment;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

final class SellerOrderEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_filters_inactive_and_foreign_products_and_reports_availability(): void
    {
        [$company, $seller, $event] = $this->assignedSeller();
        $available = $this->eventProduct($event, $company, '10.50');
        $unavailable = $this->eventProduct($event, $company, '8.00', false);
        $inactive = $this->eventProduct($event, $company, '4.00', true, ProductStatus::Inactive);
        $foreign = $this->eventProduct($event, User::factory()->company()->create(), '7.00');

        Sanctum::actingAs($seller);
        $response = $this->getJson("/api/seller/events/{$event->id}/products")
            ->assertOk()
            ->assertJsonFragment(['id' => $available->id, 'price' => '10.50', 'available' => true])
            ->assertJsonFragment(['id' => $unavailable->id, 'available' => false]);

        $ids = collect($response->json('data'))->pluck('id');
        $this->assertFalse($ids->contains($inactive->id));
        $this->assertFalse($ids->contains($foreign->id));
    }

    public function test_only_an_assigned_seller_can_access_catalog_or_create_an_order(): void
    {
        $company = User::factory()->company()->create();
        $event = Event::factory()->for($company, 'creator')->create(['starts_at' => now()->subHour(), 'status' => EventStatus::Active]);
        $product = $this->eventProduct($event, $company, '12.00');
        $seller = User::factory()->seller()->create();
        Sanctum::actingAs($seller);

        $this->getJson("/api/seller/events/{$event->id}/products")->assertNotFound();
        $this->postJson("/api/seller/events/{$event->id}/orders", $this->payload($product, '12.00'))->assertNotFound();
    }

    public function test_order_total_is_calculated_by_backend_and_it_expires(): void
    {
        [$company, $seller, $event] = $this->assignedSeller();
        $first = $this->eventProduct($event, $company, '12.50');
        $second = $this->eventProduct($event, $company, '5.25');
        Sanctum::actingAs($seller);

        $this->postJson("/api/seller/events/{$event->id}/orders", [
            'idempotency_key' => 'checkout-1',
            'items' => [
                ['event_product_id' => $first->id, 'quantity' => 2, 'expected_unit_price' => '12.50'],
                ['event_product_id' => $second->id, 'quantity' => 3, 'expected_unit_price' => '5.25'],
            ],
        ])->assertCreated()
            ->assertJsonPath('data.status', 'pending_payment')
            ->assertJsonPath('data.total', '40.75')
            ->assertJsonPath('data.company_id', $company->id)
            ->assertJsonPath('data.event_id', $event->id)
            ->assertJsonPath('data.seller_id', $seller->id);

        $this->assertDatabaseHas('seller_orders', ['total_amount' => '40.75', 'status' => 'pending_payment']);
        $this->assertDatabaseCount('seller_order_items', 2);
        $this->assertTrue(now()->addMinutes(14)->isBefore($this->app['db']->table('seller_orders')->value('expires_at')));
    }

    public function test_price_change_and_unavailable_product_are_reported_without_partial_order(): void
    {
        [$company, $seller, $event] = $this->assignedSeller();
        $changed = $this->eventProduct($event, $company, '15.00');
        $unavailable = $this->eventProduct($event, $company, '8.00', false);
        Sanctum::actingAs($seller);

        $this->postJson("/api/seller/events/{$event->id}/orders", [
            'idempotency_key' => 'changed-price',
            'items' => [
                ['event_product_id' => $changed->id, 'quantity' => 1, 'expected_unit_price' => '12.00'],
                ['event_product_id' => $unavailable->id, 'quantity' => 1, 'expected_unit_price' => '8.00'],
            ],
        ])->assertUnprocessable()->assertJsonValidationErrors('items.0.expected_unit_price');
        $this->assertDatabaseCount('seller_orders', 0);

        $this->postJson("/api/seller/events/{$event->id}/orders", $this->payload($unavailable, '8.00', 'unavailable'))
            ->assertUnprocessable()->assertJsonValidationErrors('items.0.event_product_id');
        $this->assertDatabaseCount('seller_orders', 0);
    }

    public function test_idempotency_returns_the_same_order_without_duplication(): void
    {
        [$company, $seller, $event] = $this->assignedSeller();
        $product = $this->eventProduct($event, $company, '9.90');
        Sanctum::actingAs($seller);
        $payload = $this->payload($product, '9.90', 'same-key');

        $first = $this->postJson("/api/seller/events/{$event->id}/orders", $payload)->assertCreated()->json('data.id');
        $second = $this->postJson("/api/seller/events/{$event->id}/orders", $payload)->assertOk()->json('data.id');

        $this->assertSame($first, $second);
        $this->assertDatabaseCount('seller_orders', 1);
        $this->assertDatabaseCount('seller_order_items', 1);
    }

    /** @return array{User, User, Event} */
    private function assignedSeller(): array
    {
        $company = User::factory()->company()->create();
        $seller = User::factory()->seller()->create();
        $event = Event::factory()->for($company, 'creator')->create(['starts_at' => now()->subHour(), 'status' => EventStatus::Active]);
        CompanySeller::query()->create(['company_id' => $company->id, 'seller_id' => $seller->id, 'added_by' => $company->id, 'is_active' => true]);
        EventSellerAssignment::query()->create(['event_id' => $event->id, 'seller_id' => $seller->id, 'assigned_by' => $company->id, 'is_active' => true]);

        return [$company, $seller, $event];
    }

    private function eventProduct(Event $event, User $company, string $price, bool $available = true, ProductStatus $status = ProductStatus::Active): EventProduct
    {
        $product = Product::factory()->for($company, 'company')->create(['price' => $price, 'status' => $status]);

        return EventProduct::factory()->for($event)->for($product)->create(['price' => $price, 'is_available' => $available]);
    }

    /** @return array{idempotency_key: string, items: array<int, array{event_product_id: int, quantity: int, expected_unit_price: string}>} */
    private function payload(EventProduct $product, string $price, string $key = 'checkout'): array
    {
        return ['idempotency_key' => $key, 'items' => [['event_product_id' => $product->id, 'quantity' => 1, 'expected_unit_price' => $price]]];
    }
}
