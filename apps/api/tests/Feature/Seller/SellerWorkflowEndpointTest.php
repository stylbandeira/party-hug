<?php

namespace Tests\Feature\Seller;

use App\Models\ConsumptionCard;
use App\Models\Event;
use App\Models\EventProduct;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

final class SellerWorkflowEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_register_and_validate_a_seller_for_a_company(): void
    {
        $company = User::factory()->company()->create();
        Sanctum::actingAs(User::factory()->admin()->create());
        $this->postJson('/api/sellers', [
            'name' => 'Vendedor', 'email' => 'seller@example.com', 'cpf' => '935.411.347-80',
            'company_id' => $company->id, 'password' => 'Password1!', 'password_confirmation' => 'Password1!',
        ])->assertCreated()->assertJsonPath('data.user_type', 'seller')->assertJsonPath('data.status', 'active')->assertJsonPath('data.company_id', $company->id);
    }

    public function test_seller_can_find_own_company_card_and_charge_prepaid_credits(): void
    {
        $company = User::factory()->company()->create();
        $seller = User::factory()->seller()->for($company, 'company')->create();
        $event = Event::factory()->for($company, 'creator')->create();
        $card = ConsumptionCard::factory()->for($event)->create(['credit_balance' => '50.00']);
        $product = EventProduct::factory()->for($event)->create(['price' => '12.00']);
        Sanctum::actingAs($seller);

        $this->getJson('/api/seller/cards/find?event_id='.$event->id.'&code='.$card->code)
            ->assertOk()->assertJsonPath('data.id', $card->id);
        $this->postJson('/api/cards/'.$card->id.'/transactions', ['items' => [['event_product_id' => $product->id, 'quantity' => 2]]])
            ->assertCreated()->assertJsonPath('data.transaction.total_amount', '24.00');
        $this->assertDatabaseHas('consumption_cards', ['id' => $card->id, 'credit_balance' => '26.00']);
        $this->assertDatabaseHas('card_transactions', ['created_by' => $seller->id, 'amount' => '24.00']);
    }

    public function test_seller_cannot_charge_a_card_from_another_company(): void
    {
        $seller = User::factory()->seller()->for(User::factory()->company(), 'company')->create();
        $card = ConsumptionCard::factory()->create();
        $product = EventProduct::factory()->for($card->event)->create();
        Sanctum::actingAs($seller);
        $this->postJson('/api/cards/'.$card->id.'/transactions', ['items' => [['event_product_id' => $product->id, 'quantity' => 1]]])->assertNotFound();
    }
}
