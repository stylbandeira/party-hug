<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\Sanctum;
use RuntimeException;
use Tests\TestCase;

class ApiErrorResponseTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Route::middleware('api')->prefix('api/testing/errors')->group(function (): void {
            Route::get('/forbidden', fn () => abort(403, 'Operation forbidden.'));
            Route::get('/not-found', fn () => abort(404, 'Internal model details.'));
            Route::get('/validation', fn () => throw ValidationException::withMessages(['field' => ['Invalid field.']]));
            Route::get('/internal', fn () => throw new RuntimeException('Sensitive implementation detail.'));
        });
    }

    public function test_401_response_is_standardized(): void
    {
        $this->getJson('/api/profile')
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);
    }

    public function test_403_response_is_standardized(): void
    {
        $this->getJson('/api/testing/errors/forbidden')
            ->assertForbidden()
            ->assertExactJson(['message' => 'Operation forbidden.']);
    }

    public function test_404_response_is_standardized_without_internal_details(): void
    {
        $this->getJson('/api/testing/errors/not-found')
            ->assertNotFound()
            ->assertExactJson(['message' => 'Resource not found.']);
    }

    public function test_422_response_contains_field_errors(): void
    {
        $this->getJson('/api/testing/errors/validation')
            ->assertUnprocessable()
            ->assertExactJson([
                'message' => 'The given data was invalid.',
                'errors' => ['field' => ['Invalid field.']],
            ]);
    }

    public function test_500_response_does_not_expose_exception_details(): void
    {
        $this->getJson('/api/testing/errors/internal')
            ->assertInternalServerError()
            ->assertExactJson(['message' => 'Internal server error.'])
            ->assertDontSee('Sensitive implementation detail.');
    }

    public function test_profile_middleware_keeps_its_business_message(): void
    {
        Sanctum::actingAs(User::factory()->client()->create());

        $this->getJson('/api/events')
            ->assertForbidden()
            ->assertExactJson(['message' => 'This action is unauthorized for your profile.']);
    }
}
