<?php

namespace Tests\Feature\Operations;

use App\Models\CheckoutSession;
use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\Event;
use App\Models\SellerOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

final class OperationalPaymentsEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_company_filters_searches_and_paginates_only_its_operations(): void
    {
        $company = User::factory()->company()->create();
        $otherCompany = User::factory()->company()->create();
        $firstSeller = User::factory()->seller()->create();
        $secondSeller = User::factory()->seller()->create();
        $firstEvent = Event::factory()->for($company, 'creator')->create(['name' => 'Evento A']);
        $secondEvent = Event::factory()->for($company, 'creator')->create(['name' => 'Evento B']);
        $otherEvent = Event::factory()->for($otherCompany, 'creator')->create();

        [$paidOrder, $transaction] = $this->paidOrder($company, $firstSeller, $firstEvent, '120.00', now()->subDay());
        $failedOrder = $this->failedOrder($company, $secondSeller, $secondEvent, now());
        $this->paidOrder($otherCompany, $firstSeller, $otherEvent, '999.00', now());

        Sanctum::actingAs($company);
        $this->getJson('/api/operations/orders?per_page=1')
            ->assertOk()->assertJsonPath('meta.total', 2)->assertJsonCount(1, 'data')
            ->assertJsonPath('summary.orders_count', 2)->assertJsonPath('summary.refused_payments', 1);
        $this->getJson("/api/operations/orders?event_id={$firstEvent->id}&seller_id={$firstSeller->id}&status=paid")
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $paidOrder->public_id)
            ->assertJsonPath('summary.total_sold', '120.00');
        $this->getJson('/api/operations/orders?status=payment_failed')
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $failedOrder->public_id)
            ->assertJsonPath('data.0.failure.reason', 'Saldo insuficiente.');
        $this->getJson('/api/operations/orders?search='.$transaction->public_id)
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.transaction.id', $transaction->public_id);
        $this->getJson('/api/operations/orders?date_from='.now()->format('Y-m-d').'&date_to='.now()->format('Y-m-d'))
            ->assertOk()->assertJsonPath('meta.total', 1)->assertJsonPath('data.0.id', $failedOrder->public_id);
    }

    public function test_admin_requires_representation_and_is_scoped_to_represented_company(): void
    {
        $admin = User::factory()->admin()->create();
        $company = User::factory()->company()->create();
        $other = User::factory()->company()->create();
        $seller = User::factory()->seller()->create();
        $this->paidOrder($company, $seller, Event::factory()->for($company, 'creator')->create(), '25.00', now());
        $this->paidOrder($other, $seller, Event::factory()->for($other, 'creator')->create(), '90.00', now());
        $token = $admin->createToken('operations-test')->plainTextToken;

        $this->withToken($token)->getJson('/api/operations/orders')->assertForbidden();
        $this->withToken($token)->postJson('/api/impersonation', ['company_id' => $company->id])->assertOk();
        $this->withToken($token)->getJson('/api/operations/orders')
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('summary.total_sold', '25.00');
    }

    private function paidOrder(User $company, User $seller, Event $event, string $total, $createdAt): array
    {
        $order = SellerOrder::query()->create([
            'public_id' => (string) Str::uuid(), 'company_id' => $company->id, 'event_id' => $event->id,
            'seller_id' => $seller->id, 'idempotency_key' => (string) Str::uuid(), 'status' => 'paid',
            'total_amount' => $total, 'expires_at' => now()->addHour(), 'created_at' => $createdAt, 'updated_at' => $createdAt,
        ]);
        $order->timestamps = false;
        $order->forceFill(['created_at' => $createdAt, 'updated_at' => $createdAt])->save();
        $client = User::factory()->client()->create();
        $card = ConsumptionCard::factory()->for($event)->for($client, 'user')->create();
        $transaction = ConsumptionTransaction::query()->create([
            'public_id' => (string) Str::uuid(), 'consumption_card_id' => $card->id, 'client_id' => $client->id,
            'seller_order_id' => $order->id, 'seller_id' => $seller->id, 'event_id' => $event->id,
            'company_id' => $company->id, 'total_amount' => $total, 'balance_used' => $total,
            'excess_amount' => '0.00', 'initial_status' => 'pending', 'final_status' => 'approved', 'occurred_at' => $createdAt,
        ]);
        CheckoutSession::query()->create([
            'public_id' => (string) Str::uuid(), 'seller_order_id' => $order->id,
            'token_hash' => hash('sha256', Str::random(64)), 'token_ciphertext' => Str::random(64),
            'status' => 'completed', 'expires_at' => now()->addHour(), 'used_at' => $createdAt,
            'consumption_transaction_id' => $transaction->id,
        ]);

        return [$order, $transaction];
    }

    private function failedOrder(User $company, User $seller, Event $event, $createdAt): SellerOrder
    {
        $order = SellerOrder::query()->create([
            'public_id' => (string) Str::uuid(), 'company_id' => $company->id, 'event_id' => $event->id,
            'seller_id' => $seller->id, 'idempotency_key' => (string) Str::uuid(), 'status' => 'pending_payment',
            'total_amount' => '45.00', 'expires_at' => now()->addHour(), 'created_at' => $createdAt, 'updated_at' => $createdAt,
        ]);
        $order->timestamps = false;
        $order->forceFill(['created_at' => $createdAt, 'updated_at' => $createdAt])->save();
        CheckoutSession::query()->create([
            'public_id' => (string) Str::uuid(), 'seller_order_id' => $order->id,
            'token_hash' => hash('sha256', Str::random(64)), 'token_ciphertext' => Str::random(64),
            'status' => 'pending', 'expires_at' => now()->addHour(), 'last_failure_reason' => 'Saldo insuficiente.', 'failed_at' => $createdAt,
        ]);

        return $order;
    }
}
