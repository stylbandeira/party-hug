<?php

namespace Tests\Feature\Event;

use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\ConsumptionTransactionItem;
use App\Models\Event;
use App\Models\EventProduct;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ListEventSalesSummaryEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_receives_sales_grouped_by_product_quantity_and_amount(): void
    {
        $event = Event::factory()->create();
        $card = ConsumptionCard::factory()->for($event)->create();
        $water = Product::factory()->create(['name' => 'Água mineral']);
        $drink = Product::factory()->create(['name' => 'Drink da casa']);
        $waterAtEvent = EventProduct::factory()->for($event)->for($water)->create(['price' => '10.00']);
        $drinkAtEvent = EventProduct::factory()->for($event)->for($drink)->create(['price' => '25.00']);

        $firstPurchase = ConsumptionTransaction::factory()->for($card, 'card')->create(['total_amount' => '45.00']);
        $secondPurchase = ConsumptionTransaction::factory()->for($card, 'card')->create(['total_amount' => '20.00']);
        ConsumptionTransactionItem::factory()->for($firstPurchase, 'transaction')->for($waterAtEvent, 'eventProduct')->create([
            'quantity' => 2, 'unit_price' => '10.00', 'total_amount' => '20.00',
        ]);
        ConsumptionTransactionItem::factory()->for($secondPurchase, 'transaction')->for($waterAtEvent, 'eventProduct')->create([
            'quantity' => 2, 'unit_price' => '12.00', 'total_amount' => '24.00',
        ]);
        ConsumptionTransactionItem::factory()->for($firstPurchase, 'transaction')->for($drinkAtEvent, 'eventProduct')->create([
            'quantity' => 1, 'unit_price' => '25.00', 'total_amount' => '25.00',
        ]);

        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/events/{$event->id}/sales-summary")
            ->assertOk()
            ->assertExactJson(['data' => [
                ['product_id' => $water->id, 'product_name' => 'Água mineral', 'quantity' => 4, 'average_unit_price' => '11.00', 'amount' => '44.00'],
                ['product_id' => $drink->id, 'product_name' => 'Drink da casa', 'quantity' => 1, 'average_unit_price' => '25.00', 'amount' => '25.00'],
            ]]);
    }

    public function test_sales_summary_is_isolated_by_event_and_can_be_empty(): void
    {
        $event = Event::factory()->create();
        ConsumptionTransactionItem::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/events/{$event->id}/sales-summary")
            ->assertOk()
            ->assertExactJson(['data' => []]);
    }

    public function test_sales_summary_requires_an_authenticated_admin_and_existing_event(): void
    {
        $event = Event::factory()->create();

        $this->getJson("/api/events/{$event->id}/sales-summary")->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson("/api/events/{$event->id}/sales-summary")->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson('/api/events/999999/sales-summary')->assertNotFound();
    }
}
