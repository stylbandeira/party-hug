<?php

namespace Tests\Unit\Rules;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PasswordRuleTest extends TestCase
{
    /** @return iterable<string, array{string}> */
    public static function weakPasswords(): iterable
    {
        yield 'less than eight characters' => ['Aa1!aaa'];
        yield 'without uppercase letter' => ['password1!'];
        yield 'without lowercase letter' => ['PASSWORD1!'];
        yield 'without number' => ['Password!'];
        yield 'without symbol' => ['Password1'];
    }

    public function test_accepts_a_password_with_every_required_character_group(): void
    {
        $validator = Validator::make(
            ['password' => 'Password1!'],
            ['password' => ['required', Password::defaults()]],
        );

        $this->assertTrue($validator->passes());
    }

    #[DataProvider('weakPasswords')]
    public function test_rejects_passwords_that_miss_a_requirement(string $password): void
    {
        $validator = Validator::make(
            ['password' => $password],
            ['password' => ['required', Password::defaults()]],
        );

        $this->assertTrue($validator->fails());
        $this->assertArrayHasKey('password', $validator->errors()->toArray());
    }
}
