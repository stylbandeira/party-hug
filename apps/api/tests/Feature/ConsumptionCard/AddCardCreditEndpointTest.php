<?php

namespace Tests\Feature\ConsumptionCard;

use App\Enums\CardTransactionType;
use App\Enums\ConsumptionCardStatus;
use App\Models\ConsumptionCard;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AddCardCreditEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_add_credit_and_auditable_ledger_entry_atomically(): void
    {
        $admin = User::factory()->admin()->create();
        $card = ConsumptionCard::factory()->create(['credit_balance' => '40.00']);
        Sanctum::actingAs($admin);

        $this->postJson("/api/cards/{$card->id}/credits", [
            'amount' => '50.25',
            'description' => ' Recarga no caixa ',
        ])
            ->assertOk()
            ->assertJsonPath('data.credit_balance', '90.25')
            ->assertJsonPath('data.movements.0.type', CardTransactionType::Credit->value)
            ->assertJsonPath('data.movements.0.amount', '50.25')
            ->assertJsonPath('data.movements.0.description', 'Recarga no caixa');

        $this->assertDatabaseHas('card_transactions', [
            'consumption_card_id' => $card->id,
            'type' => CardTransactionType::Credit->value,
            'amount' => '50.25',
            'created_by' => $admin->id,
        ]);
        $this->assertSame('90.25', $card->fresh()->credit_balance);
    }

    public function test_credit_requires_a_positive_valid_monetary_amount(): void
    {
        $card = ConsumptionCard::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        foreach (['0', '-1', '1.999', 'invalid'] as $amount) {
            $this->postJson("/api/cards/{$card->id}/credits", ['amount' => $amount])
                ->assertUnprocessable()
                ->assertJsonValidationErrors('amount');
        }

        $this->assertSame('90.00', $card->fresh()->credit_balance);
        $this->assertDatabaseCount('card_transactions', 0);
    }

    public function test_credit_is_rejected_for_a_card_that_is_not_active(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        foreach ([ConsumptionCardStatus::Blocked, ConsumptionCardStatus::Closed] as $status) {
            $card = ConsumptionCard::factory()->create(['status' => $status]);

            $this->postJson("/api/cards/{$card->id}/credits", ['amount' => '10.00'])
                ->assertUnprocessable()
                ->assertJsonValidationErrors('card');
        }

        $this->assertDatabaseCount('card_transactions', 0);
    }

    public function test_credit_that_would_overflow_the_card_balance_is_rolled_back(): void
    {
        $card = ConsumptionCard::factory()->create(['credit_balance' => '9999999999.99']);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson("/api/cards/{$card->id}/credits", ['amount' => '0.01'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('amount');

        $this->assertSame('9999999999.99', $card->fresh()->credit_balance);
        $this->assertDatabaseCount('card_transactions', 0);
    }

    public function test_credit_requires_an_authenticated_admin_and_existing_card(): void
    {
        $card = ConsumptionCard::factory()->create();

        $this->postJson("/api/cards/{$card->id}/credits", ['amount' => '10.00'])->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->postJson("/api/cards/{$card->id}/credits", ['amount' => '10.00'])->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->postJson('/api/cards/999999/credits', ['amount' => '10.00'])->assertNotFound();
    }
}
