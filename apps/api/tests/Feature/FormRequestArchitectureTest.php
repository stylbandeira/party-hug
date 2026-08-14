<?php

namespace Tests\Feature;

use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use SplFileInfo;
use Tests\TestCase;

class FormRequestArchitectureTest extends TestCase
{
    public function test_controllers_do_not_validate_or_read_input_directly(): void
    {
        $forbiddenPatterns = [
            '->validate(',
            'Validator::',
            '->validated(',
            '->input(',
            '->string(',
            '->integer(',
            '->boolean(',
            '->all(',
        ];

        $controllers = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator(app_path('Http/Controllers')),
        );

        foreach ($controllers as $controller) {
            if (! $controller instanceof SplFileInfo || $controller->getExtension() !== 'php') {
                continue;
            }

            $contents = file_get_contents($controller->getPathname());
            $this->assertIsString($contents);

            foreach ($forbiddenPatterns as $pattern) {
                $this->assertStringNotContainsString(
                    $pattern,
                    $contents,
                    "Controller {$controller->getFilename()} must delegate request validation and input mapping to a Form Request.",
                );
            }
        }
    }
}
