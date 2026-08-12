<?php

namespace Tests\Feature;

use App\Enums\ConsumptionCardStatus;
use App\Models\ConsumptionCard;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class ConsumptionCardModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_card_casts_money_and_status_and_has_relationships(): void
    {
        $card = ConsumptionCard::factory()->create();

        $this->assertSame(ConsumptionCardStatus::Active, $card->status);
        $this->assertSame('90.00', $card->credit_balance);
        $this->assertSame('50.00', $card->amount_consumed);
        $this->assertSame('0.00', $card->amount_due);
        $this->assertTrue($card->event->consumptionCards->contains($card));
        $this->assertTrue($card->user->consumptionCards->contains($card));
    }

    public function test_card_rejects_negative_financial_values(): void
    {
        $this->expectException(InvalidArgumentException::class);

        ConsumptionCard::factory()->create(['amount_due' => '-0.01']);
    }
}
