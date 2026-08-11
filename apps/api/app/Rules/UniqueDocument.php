<?php

namespace App\Rules;

use App\Models\User;
use App\Services\Documents\DocumentNormalizer;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

final readonly class UniqueDocument implements ValidationRule
{
    private function __construct(
        private string $column,
        private ?int $ignoreUserId = null,
    ) {}

    public static function cpf(?int $ignoreUserId = null): self
    {
        return new self('cpf', $ignoreUserId);
    }

    public static function cnpj(?int $ignoreUserId = null): self
    {
        return new self('cnpj', $ignoreUserId);
    }

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value)) {
            return;
        }

        $document = DocumentNormalizer::normalize($value);

        if ($document === null) {
            return;
        }

        $query = User::query()->where($this->column, $document);

        if ($this->ignoreUserId !== null) {
            $query->whereKeyNot($this->ignoreUserId);
        }

        if ($query->exists()) {
            $fail('The :attribute has already been taken.');
        }
    }
}
