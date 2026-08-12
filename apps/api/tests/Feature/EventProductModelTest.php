<?php

namespace Tests\Feature;

use App\Models\EventProduct;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class EventProductModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_event_and_product_have_inverse_relationships(): void
    {
        $association = EventProduct::factory()->create(['price' => '15.90']);

        $this->assertSame('15.90', $association->price);
        $this->assertTrue($association->is_available);
        $this->assertTrue($association->event->eventProducts->contains($association));
        $this->assertTrue($association->product->eventProducts->contains($association));
        $this->assertTrue($association->event->products->contains($association->product));
        $this->assertTrue($association->product->events->contains($association->event));
    }

    public function test_effective_price_uses_override_or_product_base_price(): void
    {
        $withOverride = EventProduct::factory()->create(['price' => '20.00']);
        $withoutOverride = EventProduct::factory()->create(['price' => null]);

        $this->assertSame('20.00', $withOverride->effectivePrice());
        $this->assertSame($withoutOverride->product->price, $withoutOverride->effectivePrice());
    }

    public function test_event_specific_price_cannot_be_negative(): void
    {
        $this->expectException(InvalidArgumentException::class);
        EventProduct::factory()->create(['price' => '-0.01']);
    }
}
