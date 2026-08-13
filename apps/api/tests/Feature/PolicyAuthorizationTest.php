<?php

namespace Tests\Feature;

use App\Authorization\Report;
use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\Event;
use App\Models\TicketBatch;
use App\Models\TicketType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class PolicyAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_admin_can_manage_events_tickets_and_reports(): void
    {
        $admin = User::factory()->admin()->create();
        $client = User::factory()->client()->create();
        $company = User::factory()->company()->create();
        $event = Event::factory()->for($admin, 'creator')->create();
        $ticketType = TicketType::factory()->for($event)->create();
        $batch = TicketBatch::factory()->forTicketType($ticketType)->create();

        $this->assertTrue(Gate::forUser($admin)->allows('create', Event::class));
        $this->assertTrue(Gate::forUser($admin)->allows('update', $event));
        $this->assertTrue(Gate::forUser($admin)->allows('update', $ticketType));
        $this->assertTrue(Gate::forUser($admin)->allows('delete', $batch));
        $this->assertTrue(Gate::forUser($admin)->allows('viewAny', Report::class));

        foreach ([$client, $company] as $unauthorizedUser) {
            $this->assertFalse(Gate::forUser($unauthorizedUser)->allows('create', Event::class));
            $this->assertFalse(Gate::forUser($unauthorizedUser)->allows('update', $event));
            $this->assertFalse(Gate::forUser($unauthorizedUser)->allows('update', $ticketType));
            $this->assertFalse(Gate::forUser($unauthorizedUser)->allows('delete', $batch));
            $this->assertFalse(Gate::forUser($unauthorizedUser)->allows('viewAny', Report::class));
        }
    }

    public function test_client_can_only_view_own_card_and_transactions(): void
    {
        $admin = User::factory()->admin()->create();
        $owner = User::factory()->client()->create();
        $otherClient = User::factory()->client()->create(['cpf' => '12345678909']);
        $card = ConsumptionCard::factory()->for($owner)->create();
        $transaction = ConsumptionTransaction::factory()->for($card, 'card')->create();

        $this->assertTrue(Gate::forUser($admin)->allows('view', $card));
        $this->assertTrue(Gate::forUser($admin)->allows('view', $transaction));
        $this->assertTrue(Gate::forUser($owner)->allows('view', $card));
        $this->assertTrue(Gate::forUser($owner)->allows('viewAny', [ConsumptionTransaction::class, $card]));
        $this->assertTrue(Gate::forUser($owner)->allows('view', $transaction));

        $this->assertFalse(Gate::forUser($otherClient)->allows('view', $card));
        $this->assertFalse(Gate::forUser($otherClient)->allows('viewAny', [ConsumptionTransaction::class, $card]));
        $this->assertFalse(Gate::forUser($otherClient)->allows('view', $transaction));
        $this->assertFalse(Gate::forUser($owner)->allows('update', $card));
        $this->assertFalse(Gate::forUser($owner)->allows('create', ConsumptionTransaction::class));
    }
}
