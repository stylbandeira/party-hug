<?php

namespace Tests\Feature\Event;

use App\Enums\CardTransactionType;
use App\Models\CardTransaction;
use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\ConsumptionTransactionItem;
use App\Models\Event;
use App\Models\EventProduct;
use App\Models\Product;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ShowEventFinancialReportEndpointTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    public function test_admin_receives_a_consolidated_financial_report(): void
    {
        CarbonImmutable::setTestNow('2026-08-12 20:00:00');
        $event = Event::factory()->create(['name' => 'Festival Party Hug']);
        $card = ConsumptionCard::factory()->for($event)->create(['amount_due' => '15.00']);
        CardTransaction::factory()->for($card, 'card')->create(['type' => CardTransactionType::Credit, 'amount' => '90.00']);
        CardTransaction::factory()->for($card, 'card')->create(['type' => CardTransactionType::Payment, 'amount' => '25.00']);
        $product = Product::factory()->create(['name' => 'Água mineral']);
        $eventProduct = EventProduct::factory()->for($event)->for($product)->create(['price' => '10.00']);
        $purchase = ConsumptionTransaction::factory()->for($card, 'card')->create(['total_amount' => '20.00']);
        ConsumptionTransactionItem::factory()->for($purchase, 'transaction')->for($eventProduct, 'eventProduct')->create([
            'quantity' => 2,
            'unit_price' => '10.00',
            'total_amount' => '20.00',
        ]);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/events/{$event->id}/financial-report")
            ->assertOk()
            ->assertJsonPath('data.event.id', $event->id)
            ->assertJsonPath('data.event.name', 'Festival Party Hug')
            ->assertJsonPath('data.summary.revenue', '115.00')
            ->assertJsonPath('data.summary.credits_added', '90.00')
            ->assertJsonPath('data.summary.total_consumption', '20.00')
            ->assertJsonPath('data.summary.amount_paid', '25.00')
            ->assertJsonPath('data.summary.amount_pending', '15.00')
            ->assertJsonPath('data.summary.clients', 1)
            ->assertJsonPath('data.sales_by_product.0.product_name', 'Água mineral')
            ->assertJsonPath('data.sales_by_product.0.quantity', 2)
            ->assertJsonPath('data.sales_by_product.0.average_unit_price', '10.00')
            ->assertJsonPath('data.sales_by_product.0.amount', '20.00')
            ->assertJsonCount(0, 'data.tickets_by_batch')
            ->assertJsonPath('data.generated_at', '2026-08-12T20:00:00.000000Z');
    }

    public function test_empty_event_report_returns_zero_totals_and_empty_breakdowns(): void
    {
        $event = Event::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/events/{$event->id}/financial-report")
            ->assertOk()
            ->assertJsonPath('data.summary.revenue', '0.00')
            ->assertJsonPath('data.summary.total_consumption', '0.00')
            ->assertJsonCount(0, 'data.sales_by_product')
            ->assertJsonCount(0, 'data.tickets_by_batch');
    }

    public function test_financial_report_requires_an_authenticated_admin_and_existing_event(): void
    {
        $event = Event::factory()->create();
        $this->getJson("/api/events/{$event->id}/financial-report")->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson("/api/events/{$event->id}/financial-report")->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson('/api/events/999999/financial-report')->assertNotFound();
    }
}
