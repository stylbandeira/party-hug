<?php

namespace Tests\Feature;

use Tests\TestCase;

class ApiDocumentationTest extends TestCase
{
    public function test_swagger_ui_is_available(): void
    {
        $this->get('/api/documentation')
            ->assertOk()
            ->assertSee('SwaggerUIBundle', escape: false)
            ->assertSee('openapi.yaml', escape: false);
    }

    public function test_openapi_specification_is_publicly_available(): void
    {
        $this->get('/openapi.yaml')
            ->assertOk()
            ->assertHeader('content-type', 'application/yaml');

        $specification = file_get_contents(public_path('openapi.yaml'));

        $this->assertIsString($specification);
        $this->assertStringContainsString('openapi: 3.0.3', $specification);
        $this->assertStringContainsString('/events:', $specification);
    }
}
