<?php

namespace Tests\Feature\Event;

use App\Enums\EventPaymentMode;
use App\Enums\EventStatus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class CreateEventEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_an_event(): void
    {
        $admin = User::factory()->admin()->create();
        $otherAdmin = User::factory()->admin()->create();
        Sanctum::actingAs($admin);

        $response = $this->postJson('/api/events', [
            ...$this->validPayload(),
            'created_by' => $otherAdmin->id,
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.name', 'Festival Party Hug')
            ->assertJsonPath('data.starts_at', '2026-09-20T20:00:00.000000Z')
            ->assertJsonPath('data.ends_at', '2026-09-20T23:30:00.000000Z')
            ->assertJsonPath('data.payment_mode', EventPaymentMode::Prepaid->value)
            ->assertJsonPath('data.status', EventStatus::Draft->value)
            ->assertJsonPath('data.created_by', $admin->id)
            ->assertJsonStructure(['data' => [
                'id', 'name', 'starts_at', 'ends_at', 'payment_mode', 'status',
                'created_by', 'created_at', 'updated_at',
            ]]);

        $this->assertDatabaseHas('events', [
            'name' => 'Festival Party Hug',
            'payment_mode' => EventPaymentMode::Prepaid->value,
            'status' => EventStatus::Draft->value,
            'created_by' => $admin->id,
        ]);
    }

    /** @return iterable<string, array{string}> */
    public static function invalidEndTimes(): iterable
    {
        yield 'equal to start time' => ['20:00'];
        yield 'before start time' => ['19:59'];
    }

    #[DataProvider('invalidEndTimes')]
    public function test_end_time_must_be_after_start_time(string $endTime): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson('/api/events', $this->validPayload(['end_time' => $endTime]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('end_time');

        $this->assertDatabaseCount('events', 0);
    }

    public function test_payment_mode_must_be_valid(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson('/api/events', $this->validPayload(['payment_mode' => 'cash']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('payment_mode');

        $this->assertDatabaseCount('events', 0);
    }

    public function test_admin_can_create_an_event_with_an_image(): void
    {
        Storage::fake('public');
        Sanctum::actingAs(User::factory()->admin()->create());

        $response = $this->post('/api/events', [
            ...$this->validPayload(),
            'image' => UploadedFile::fake()->createWithContent(
                'festival.png',
                base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='),
            ),
            'cover_image' => UploadedFile::fake()->createWithContent(
                'festival-cover.jpg',
                base64_decode('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAF//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABBQJ//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwF//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwF//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQAGPwJ//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPyF//9oADAMBAAIAAwAAABD/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/EP/EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQIBAT8Q/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxB//9k='),
            ),
        ])->assertCreated()
            ->assertJsonPath('data.image_url', fn ($url) => is_string($url) && str_starts_with($url, '/event-images/'))
            ->assertJsonPath('data.cover_image_url', fn ($url) => is_string($url) && str_starts_with($url, '/event-images/'));

        $imagePath = basename((string) $response->json('data.image_url'));
        Storage::disk('public')->assertExists("events/{$imagePath}");
        Storage::disk('public')->assertExists('events/'.basename((string) $response->json('data.cover_image_url')));
    }

    public function test_event_image_must_use_an_allowed_format_and_respect_ten_megabytes(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->post('/api/events', [
            ...$this->validPayload(),
            'image' => UploadedFile::fake()->create('event.gif', 11 * 1024, 'image/gif'),
        ])->assertUnprocessable()->assertJsonValidationErrors('image');

        $this->post('/api/events', [
            ...$this->validPayload(),
            'cover_image' => UploadedFile::fake()->create('cover.gif', 11 * 1024, 'image/gif'),
        ])->assertUnprocessable()->assertJsonValidationErrors('cover_image');
    }

    public function test_admin_can_create_an_event_that_spans_multiple_days(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson('/api/events', $this->validPayload([
            'end_date' => '2026-09-22',
            'end_time' => '08:00',
        ]))
            ->assertCreated()
            ->assertJsonPath('data.starts_at', '2026-09-20T20:00:00.000000Z')
            ->assertJsonPath('data.ends_at', '2026-09-22T08:00:00.000000Z');
    }

    public function test_end_date_cannot_be_before_start_date(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson('/api/events', $this->validPayload([
            'end_date' => '2026-09-19',
        ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('end_date');
    }

    public function test_creation_requires_authentication(): void
    {
        $this->postJson('/api/events', $this->validPayload())->assertUnauthorized();
    }

    public function test_only_admin_can_create_events(): void
    {
        Sanctum::actingAs(User::factory()->client()->create());

        $this->postJson('/api/events', $this->validPayload())->assertForbidden();
        $this->assertDatabaseCount('events', 0);
    }

    /**
     * @param  array<string, string>  $overrides
     * @return array<string, string>
     */
    private function validPayload(array $overrides = []): array
    {
        return [
            'name' => 'Festival Party Hug',
            'date' => '2026-09-20',
            'start_time' => '20:00',
            'end_time' => '23:30',
            'payment_mode' => EventPaymentMode::Prepaid->value,
            ...$overrides,
        ];
    }
}
