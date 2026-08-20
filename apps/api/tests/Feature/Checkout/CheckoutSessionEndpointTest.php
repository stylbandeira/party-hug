<?php

namespace Tests\Feature\Checkout;

use App\Enums\CheckoutSessionStatus;
use App\Enums\EventPaymentMode;
use App\Enums\EventStatus;
use App\Models\CompanySeller;
use App\Models\ConsumptionCard;
use App\Models\Event;
use App\Models\EventProduct;
use App\Models\EventSellerAssignment;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

final class CheckoutSessionEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_seller_generates_an_opaque_expiring_session_for_one_pending_order(): void
    {
        [$seller, $orderId] = $this->pendingOrder();
        Sanctum::actingAs($seller);

        $first = $this->postJson("/api/seller/orders/{$orderId}/checkout-sessions")
            ->assertCreated()
            ->assertJsonPath('data.order_id', $orderId)
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.total', '12.50')
            ->assertJsonStructure(['data' => ['id', 'order_id', 'status', 'total', 'expires_at', 'qr_code_payload']]);

        $payload = $first->json('data.qr_code_payload');
        $this->assertStringStartsWith('partyhug://checkout?token=', $payload);
        $this->assertStringNotContainsString('12.50', $payload);
        $this->assertStringNotContainsString($orderId, $payload);
        $this->assertTrue(now()->addMinutes(4)->isBefore($first->json('data.expires_at')));

        $secondPayload = $this->postJson("/api/seller/orders/{$orderId}/checkout-sessions")
            ->assertOk()->json('data.qr_code_payload');
        $this->assertSame($payload, $secondPayload);
        $this->assertDatabaseCount('checkout_sessions', 1);
    }

    public function test_expired_session_is_rejected_and_can_be_replaced_without_duplicating_order(): void
    {
        [$seller, $orderId] = $this->pendingOrder();
        Sanctum::actingAs($seller);
        $first = $this->postJson("/api/seller/orders/{$orderId}/checkout-sessions")->json('data');

        $this->app['db']->table('checkout_sessions')->where('public_id', $first['id'])->update(['expires_at' => now()->subSecond()]);
        $this->getJson("/api/seller/checkout-sessions/{$first['id']}")
            ->assertOk()->assertJsonPath('data.status', 'expired');

        $second = $this->postJson("/api/seller/orders/{$orderId}/checkout-sessions")
            ->assertCreated()->json('data');
        $this->assertNotSame($first['id'], $second['id']);
        $this->assertNotSame($first['qr_code_payload'], $second['qr_code_payload']);
        $this->assertDatabaseCount('seller_orders', 1);
        $this->assertDatabaseCount('checkout_sessions', 2);
    }

    public function test_cancelled_session_is_invalidated(): void
    {
        [$seller, $orderId] = $this->pendingOrder();
        Sanctum::actingAs($seller);
        $session = $this->postJson("/api/seller/orders/{$orderId}/checkout-sessions")->json('data');

        $this->deleteJson("/api/seller/checkout-sessions/{$session['id']}")->assertNoContent();
        $this->assertDatabaseHas('checkout_sessions', [
            'public_id' => $session['id'],
            'status' => CheckoutSessionStatus::Cancelled->value,
        ]);
    }

    public function test_token_tampering_expiration_and_reuse_cannot_create_a_second_charge(): void
    {
        [$seller, $orderId, $client, $card] = $this->pendingOrder(true);
        Sanctum::actingAs($seller);
        $session = $this->postJson("/api/seller/orders/{$orderId}/checkout-sessions")->json('data');
        $token = $this->tokenFromPayload($session['qr_code_payload']);

        Sanctum::actingAs($client);
        $this->getJson('/api/me/cards')->assertOk()->assertJsonPath('data.0.id', $card->id);
        $this->postJson("/api/checkout-sessions/{$token}x/authorize", ['card_id' => $card->id])->assertNotFound();
        $this->assertDatabaseCount('consumption_transactions', 0);

        $this->app['db']->table('checkout_sessions')->where('public_id', $session['id'])->update(['expires_at' => now()->subSecond()]);
        $this->postJson("/api/checkout-sessions/{$token}/authorize", ['card_id' => $card->id])
            ->assertUnprocessable()->assertJsonValidationErrors('checkout');

        Sanctum::actingAs($seller);
        $replacement = $this->postJson("/api/seller/orders/{$orderId}/checkout-sessions")->assertCreated()->json('data');
        $token = $this->tokenFromPayload($replacement['qr_code_payload']);

        Sanctum::actingAs($client);
        $this->postJson("/api/checkout-sessions/{$token}/authorize", ['card_id' => $card->id])
            ->assertCreated()->assertJsonPath('data.transaction.total_amount', '12.50');
        $this->getJson('/api/me/payments')
            ->assertOk()->assertJsonPath('data.0.status', 'approved')->assertJsonPath('data.0.total', '12.50');
        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson('/api/me/payments')->assertOk()->assertJsonCount(0, 'data');

        Sanctum::actingAs($seller);
        $this->getJson("/api/seller/checkout-sessions/{$replacement['id']}")
            ->assertOk()->assertJsonPath('data.status', 'completed')->assertJsonPath('data.operation.status', 'approved');
        $this->getJson('/api/seller/orders')->assertOk()->assertJsonPath('data.0.id', $orderId);
        Sanctum::actingAs(User::factory()->seller()->create());
        $this->getJson("/api/seller/checkout-sessions/{$replacement['id']}")->assertNotFound();
        $this->getJson('/api/seller/orders')->assertOk()->assertJsonCount(0, 'data');

        Sanctum::actingAs($client);
        $this->postJson("/api/checkout-sessions/{$token}/authorize", ['card_id' => $card->id])
            ->assertUnprocessable()->assertJsonValidationErrors('checkout');

        $this->assertDatabaseCount('consumption_transactions', 1);
        $this->assertDatabaseCount('consumption_transaction_items', 1);
        $this->assertDatabaseHas('seller_orders', ['public_id' => $orderId, 'status' => 'paid']);
        $this->assertDatabaseHas('consumption_transactions', [
            'seller_order_id' => $this->app['db']->table('seller_orders')->where('public_id', $orderId)->value('id'),
            'client_id' => $client->id,
            'seller_id' => $seller->id,
            'total_amount' => '12.50',
            'balance_used' => '12.50',
            'excess_amount' => '0.00',
            'initial_status' => 'pending',
            'final_status' => 'approved',
        ]);
    }

    public function test_postpaid_checkout_records_balance_and_excess_separately(): void
    {
        [$seller, $orderId, $client, $card] = $this->pendingOrder(true, EventPaymentMode::Postpaid, '5.00');
        Sanctum::actingAs($seller);
        $session = $this->postJson("/api/seller/orders/{$orderId}/checkout-sessions")->json('data');
        $token = $this->tokenFromPayload($session['qr_code_payload']);

        Sanctum::actingAs($client);
        $response = $this->postJson("/api/checkout-sessions/{$token}/authorize", ['card_id' => $card->id])
            ->assertCreated()
            ->assertJsonPath('data.transaction.balance_used', '5.00')
            ->assertJsonPath('data.transaction.excess_amount', '7.50')
            ->assertJsonPath('data.transaction.status', 'approved');

        $this->assertNotEmpty($response->json('data.transaction.id'));
        $this->assertDatabaseHas('consumption_cards', ['id' => $card->id, 'credit_balance' => '0.00', 'amount_due' => '7.50']);
    }

    public function test_prepaid_insufficient_balance_rolls_back_without_partial_movement(): void
    {
        [$seller, $orderId, $client, $card] = $this->pendingOrder(true, EventPaymentMode::Prepaid, '5.00');
        Sanctum::actingAs($seller);
        $session = $this->postJson("/api/seller/orders/{$orderId}/checkout-sessions")->json('data');
        $token = $this->tokenFromPayload($session['qr_code_payload']);

        Sanctum::actingAs($client);
        $this->postJson("/api/checkout-sessions/{$token}/authorize", ['card_id' => $card->id])
            ->assertUnprocessable()->assertJsonValidationErrors('card_id');

        $this->assertDatabaseCount('consumption_transactions', 0);
        $this->assertDatabaseHas('consumption_cards', ['id' => $card->id, 'credit_balance' => '5.00', 'amount_consumed' => $card->amount_consumed]);
        $this->assertDatabaseHas('seller_orders', ['public_id' => $orderId, 'status' => 'pending_payment']);
        $this->assertDatabaseHas('checkout_sessions', ['public_id' => $session['id'], 'status' => 'pending', 'used_at' => null]);
    }

    public function test_client_can_review_checkout_without_authorizing_it(): void
    {
        [$seller, $orderId, $client] = $this->pendingOrder(true);
        Sanctum::actingAs($seller);
        $session = $this->postJson("/api/seller/orders/{$orderId}/checkout-sessions")->json('data');
        $token = $this->tokenFromPayload($session['qr_code_payload']);

        Sanctum::actingAs($client);
        $this->getJson("/api/checkout-sessions/{$token}")
            ->assertOk()
            ->assertJsonPath('data.id', $session['id'])
            ->assertJsonPath('data.total', '12.50')
            ->assertJsonPath('data.items.0.quantity', 1)
            ->assertJsonStructure(['data' => ['establishment', 'event' => ['id', 'name'], 'items']]);

        $this->assertDatabaseCount('consumption_transactions', 0);
        $this->assertDatabaseHas('seller_orders', ['public_id' => $orderId, 'status' => 'pending_payment']);

        $this->app['db']->table('checkout_sessions')->where('public_id', $session['id'])->update(['expires_at' => now()->subSecond()]);
        $this->getJson("/api/checkout-sessions/{$token}")
            ->assertUnprocessable()
            ->assertJsonPath('errors.checkout.0', 'Este QR Code expirou ou foi cancelado.');
        $this->getJson("/api/checkout-sessions/{$token}x")->assertNotFound();
    }

    /** @return array{User, string, User|null, ConsumptionCard|null} */
    private function pendingOrder(bool $withClient = false, EventPaymentMode $paymentMode = EventPaymentMode::Prepaid, string $balance = '100.00'): array
    {
        $company = User::factory()->company()->create();
        $seller = User::factory()->seller()->create();
        $event = Event::factory()->for($company, 'creator')->create(['payment_mode' => $paymentMode, 'starts_at' => now()->subHour(), 'status' => EventStatus::Active]);
        CompanySeller::query()->create(['company_id' => $company->id, 'seller_id' => $seller->id, 'added_by' => $company->id, 'is_active' => true]);
        EventSellerAssignment::query()->create(['event_id' => $event->id, 'seller_id' => $seller->id, 'assigned_by' => $company->id, 'is_active' => true]);
        $product = Product::factory()->for($company, 'company')->create(['price' => '12.50']);
        $eventProduct = EventProduct::factory()->for($event)->for($product)->create(['price' => '12.50']);

        Sanctum::actingAs($seller);
        $orderId = $this->postJson("/api/seller/events/{$event->id}/orders", [
            'idempotency_key' => 'checkout-session-order',
            'items' => [['event_product_id' => $eventProduct->id, 'quantity' => 1, 'expected_unit_price' => '12.50']],
        ])->assertCreated()->json('data.id');

        if (! $withClient) {
            return [$seller, $orderId, null, null];
        }

        $client = User::factory()->client()->create();
        $card = ConsumptionCard::factory()->for($event)->for($client, 'user')->create(['credit_balance' => $balance]);

        return [$seller, $orderId, $client, $card];
    }

    private function tokenFromPayload(string $payload): string
    {
        parse_str((string) parse_url($payload, PHP_URL_QUERY), $query);

        return (string) $query['token'];
    }
}
