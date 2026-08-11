<?php

namespace App\Rules;

use App\Services\Documents\DocumentNormalizer;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

final class ValidCpf implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || ! self::isValid($value)) {
            $fail('The :attribute must be a valid CPF.');
        }
    }

    public static function isValid(string $value): bool
    {
        $cpf = DocumentNormalizer::normalize($value);

        if ($cpf === null || strlen($cpf) !== 11 || preg_match('/^(\d)\1{10}$/', $cpf) === 1) {
            return false;
        }

        for ($digitPosition = 9; $digitPosition <= 10; $digitPosition++) {
            $sum = 0;

            for ($index = 0; $index < $digitPosition; $index++) {
                $sum += ((int) $cpf[$index]) * (($digitPosition + 1) - $index);
            }

            $remainder = $sum % 11;
            $expectedDigit = $remainder < 2 ? 0 : 11 - $remainder;

            if ((int) $cpf[$digitPosition] !== $expectedDigit) {
                return false;
            }
        }

        return true;
    }
}
