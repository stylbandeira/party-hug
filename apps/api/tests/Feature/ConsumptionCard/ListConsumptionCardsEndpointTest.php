<?php

namespace Tests\Feature\ConsumptionCard;

use App\Models\ConsumptionCard;
use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ListConsumptionCardsEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_receives_only_cards_from_selected_event_with_pagination(): void
    {
        $admin = User::factory()->admin()->create();
        $event = Event::factory()->for($admin, 'creator')->create();
        ConsumptionCard::factory()->count(2)->for($event)->create();
        ConsumptionCard::factory()->create();
        Sanctum::actingAs($admin);

        $this->getJson("/api/events/{$event->id}/cards?per_page=1")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.total', 2)
            ->assertJsonStructure(['data' => [[
                'id', 'event_id', 'user_id', 'code', 'qr_code', 'status',
                'credit_balance', 'amount_consumed', 'amount_due',
                'user' => ['id', 'name', 'cpf', 'rg'],
            ]]]);
    }

    public function test_filters_cards_by_client_and_card_identifiers(): void
    {
        $admin = User::factory()->admin()->create();
        $event = Event::factory()->for($admin, 'creator')->create();
        $client = User::factory()->client()->create([
            'name' => 'Maria da Silva',
            'cpf' => '52998224725',
            'rg' => '12.345.678-9',
        ]);
        ConsumptionCard::factory()->for($event)->for($client)->create([
            'code' => 'PH-CARD-ABC123',
            'qr_code' => 'qr-token-unique',
        ]);
        Sanctum::actingAs($admin);

        foreach ([
            'name=mArIa',
            'cpf=529.982.247-25',
            'rg=12.345.678-9',
            'code=card-abc',
            'qr_code=qr-token-unique',
        ] as $filter) {
            $this->getJson("/api/events/{$event->id}/cards?{$filter}")
                ->assertOk()
                ->assertJsonCount(1, 'data')
                ->assertJsonPath('data.0.user.name', 'Maria da Silva');
        }
    }

    public function test_single_search_finds_every_supported_card_field(): void
    {
        $admin = User::factory()->admin()->create();
        $event = Event::factory()->for($admin, 'creator')->create();
        $client = User::factory()->client()->create([
            'name' => 'Joana Party Hug',
            'cpf' => '52998224725',
            'rg' => '12.345.678-9',
        ]);
        ConsumptionCard::factory()->for($event)->for($client)->create([
            'code' => 'PH-UNIFIED-42',
            'qr_code' => 'QR-UNIFIED-TOKEN',
        ]);
        Sanctum::actingAs($admin);

        foreach (['joana', '529.982.247-25', '12.345.678-9', 'unified-42', 'qr-unified-token'] as $search) {
            $this->getJson("/api/events/{$event->id}/cards?search=".urlencode($search))
                ->assertOk()
                ->assertJsonCount(1, 'data');
        }
    }

    public function test_filters_can_be_combined_and_return_an_empty_result(): void
    {
        $event = Event::factory()->create();
        Sanctum::actingAs(User::query()->findOrFail($event->created_by));
        ConsumptionCard::factory()->for($event)->create(['code' => 'CARD-FOUND']);

        $this->getJson("/api/events/{$event->id}/cards?code=CARD-FOUND&name=Inexistente")
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_listing_requires_admin_and_an_existing_event(): void
    {
        $event = Event::factory()->create();

        $this->getJson("/api/events/{$event->id}/cards")->assertUnauthorized();

        Sanctum::actingAs(User::factory()->client()->create());
        $this->getJson("/api/events/{$event->id}/cards")->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson('/api/events/999999/cards')->assertNotFound();
    }

    public function test_listing_validates_pagination_and_filter_lengths(): void
    {
        $event = Event::factory()->create();
        Sanctum::actingAs(User::query()->findOrFail($event->created_by));

        $this->getJson("/api/events/{$event->id}/cards?page=0&per_page=101&name=".str_repeat('a', 256))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['page', 'per_page', 'name']);
    }
}
