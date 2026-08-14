<?php

namespace Tests\Feature;

use App\Models\ConsumptionCard;
use App\Models\Event;
use App\Models\EventProduct;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class CriticalEndpointFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_complete_the_critical_api_flow_with_a_bearer_token(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin-flow@partyhug.test',
            'password' => 'Password1!',
        ]);

        $loginResponse = $this->postJson('/api/login', [
            'email' => $admin->email,
            'password' => 'Password1!',
        ])->assertOk();

        $token = $loginResponse->json('data.token');
        $this->assertIsString($token);
        $this->withToken($token);

        $eventResponse = $this->postJson('/api/events', [
            'name' => 'Fluxo crítico Party Hug',
            'date' => '2027-01-15',
            'end_date' => '2027-01-16',
            'start_time' => '20:00',
            'end_time' => '04:00',
            'payment_mode' => 'prepaid',
        ])->assertCreated();

        $eventId = $eventResponse->json('data.id');
        $this->assertIsInt($eventId);
        $event = Event::query()->findOrFail($eventId);

        $ticketTypeResponse = $this->postJson("/api/events/{$eventId}/ticket-types", [
            'name' => 'VIP',
        ])->assertCreated();
        $ticketTypeId = $ticketTypeResponse->json('data.id');
        $this->assertIsInt($ticketTypeId);

        $this->postJson("/api/events/{$eventId}/ticket-types/{$ticketTypeId}/batches", [
            'name' => 'Primeiro lote',
            'ticket_price' => '100.00',
            'ticket_price_with_credit' => '150.00',
            'consumption_credit' => '50.00',
            'quantity' => 500,
            'starts_at' => '2026-10-01 00:00:00',
            'ends_at' => '2026-12-31 23:59:59',
        ])->assertCreated();

        $client = User::factory()->client()->create();
        $card = ConsumptionCard::factory()->for($event)->for($client)->create([
            'credit_balance' => '0.00',
            'amount_consumed' => '0.00',
            'amount_due' => '0.00',
        ]);

        $this->postJson("/api/cards/{$card->id}/credits", [
            'amount' => '90.00',
            'description' => 'Crédito inicial',
        ])->assertOk()->assertJsonPath('data.credit_balance', '90.00');

        $eventProduct = EventProduct::factory()->for($event)->create(['price' => '25.00']);

        $this->postJson("/api/cards/{$card->id}/transactions", [
            'items' => [['event_product_id' => $eventProduct->id, 'quantity' => 2]],
        ])->assertCreated()
            ->assertJsonPath('data.transaction.total_amount', '50.00')
            ->assertJsonPath('data.card.credit_balance', '40.00')
            ->assertJsonPath('data.card.amount_due', '0.00');

        $this->getJson("/api/events/{$eventId}/summary")
            ->assertOk()
            ->assertJsonPath('data.credits_added', '90.00')
            ->assertJsonPath('data.total_consumption', '50.00')
            ->assertJsonPath('data.active_cards', 1);

        $this->getJson("/api/cards/{$card->id}/transactions")
            ->assertOk()
            ->assertJsonPath('data.0.total_amount', '50.00');

        $this->postJson('/api/logout')->assertNoContent();
        Auth::forgetGuards();
        $this->getJson('/api/me')->assertUnauthorized();
    }
}
