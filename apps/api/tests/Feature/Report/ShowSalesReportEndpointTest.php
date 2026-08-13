<?php

namespace Tests\Feature\Report;

use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\ConsumptionTransactionItem;
use App\Models\Event;
use App\Models\EventProduct;
use App\Models\Product;
use App\Models\User;
use Brick\Math\BigDecimal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ShowSalesReportEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_receives_sales_grouped_by_product_period_card_and_event(): void
    {
        $firstEvent = Event::factory()->create(['name' => 'Evento A']);
        $secondEvent = Event::factory()->create(['name' => 'Evento B']);
        $firstCard = ConsumptionCard::factory()->for($firstEvent)->create(['code' => 'CARD-A']);
        $secondCard = ConsumptionCard::factory()->for($secondEvent)->create(['code' => 'CARD-B']);
        $water = Product::factory()->create(['name' => 'Água']);
        $drink = Product::factory()->create(['name' => 'Drink']);

        $this->sale($firstCard, EventProduct::factory()->for($firstEvent)->for($water)->create(), 2, '10.00', '2026-08-01 20:00:00');
        $this->sale($firstCard, EventProduct::factory()->for($firstEvent)->for($drink)->create(), 1, '25.00', '2026-08-02 20:00:00');
        $this->sale($secondCard, EventProduct::factory()->for($secondEvent)->for($water)->create(), 3, '12.00', '2026-08-02 21:00:00');
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson('/api/reports/sales')
            ->assertOk()
            ->assertJsonPath('data.totals.quantity', 6)
            ->assertJsonPath('data.totals.amount', '81.00')
            ->assertJsonPath('data.by_product.0.label', 'Água')
            ->assertJsonPath('data.by_product.0.quantity', 5)
            ->assertJsonPath('data.by_product.0.amount', '56.00')
            ->assertJsonPath('data.by_period.0.id', '2026-08-01')
            ->assertJsonPath('data.by_period.1.amount', '61.00')
            ->assertJsonCount(2, 'data.by_card')
            ->assertJsonCount(2, 'data.by_event');
    }

    public function test_filters_are_applied_before_every_grouping(): void
    {
        $event = Event::factory()->create(['name' => 'Evento filtrado']);
        $card = ConsumptionCard::factory()->for($event)->create(['code' => 'CARD-FILTER']);
        $product = Product::factory()->create(['name' => 'Água']);
        $eventProduct = EventProduct::factory()->for($event)->for($product)->create();
        $this->sale($card, $eventProduct, 2, '10.00', '2026-08-10 20:00:00');
        $this->sale($card, $eventProduct, 1, '10.00', '2026-07-01 20:00:00');
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson("/api/reports/sales?event_id={$event->id}&card_id={$card->id}&date_from=2026-08-01&date_to=2026-08-31")
            ->assertOk()
            ->assertJsonPath('data.totals.quantity', 2)
            ->assertJsonPath('data.totals.amount', '20.00')
            ->assertJsonCount(1, 'data.by_product')
            ->assertJsonCount(1, 'data.by_period')
            ->assertJsonCount(1, 'data.by_card')
            ->assertJsonCount(1, 'data.by_event');
    }

    public function test_report_validates_filters_and_requires_admin(): void
    {
        $this->getJson('/api/reports/sales')->assertUnauthorized();
        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson('/api/reports/sales')->assertForbidden();
        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson('/api/reports/sales?date_from=2026-08-10&date_to=2026-08-01&event_id=999999&card_id=999999')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['date_to', 'event_id', 'card_id']);
    }

    private function sale(ConsumptionCard $card, EventProduct $eventProduct, int $quantity, string $unitPrice, string $occurredAt): void
    {
        $total = (string) BigDecimal::of($unitPrice)->multipliedBy($quantity)->toScale(2);
        $transaction = ConsumptionTransaction::factory()->for($card, 'card')->create(['total_amount' => $total, 'occurred_at' => $occurredAt]);
        ConsumptionTransactionItem::factory()->for($transaction, 'transaction')->for($eventProduct, 'eventProduct')->create([
            'quantity' => $quantity, 'unit_price' => $unitPrice, 'total_amount' => $total,
        ]);
    }
}
