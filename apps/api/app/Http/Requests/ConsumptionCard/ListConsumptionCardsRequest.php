<?php

namespace App\Http\Requests\ConsumptionCard;

use App\DTOs\ConsumptionCard\ListConsumptionCardsData;
use App\Services\Documents\DocumentNormalizer;
use Illuminate\Foundation\Http\FormRequest;

class ListConsumptionCardsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'search' => ['sometimes', 'string', 'max:255'],
            'name' => ['sometimes', 'string', 'max:255'],
            'cpf' => ['sometimes', 'string', 'max:20'],
            'rg' => ['sometimes', 'string', 'max:20'],
            'code' => ['sometimes', 'string', 'max:255'],
            'qr_code' => ['sometimes', 'string', 'max:255'],
        ];
    }

    protected function prepareForValidation(): void
    {
        foreach (['search', 'name', 'code', 'qr_code'] as $field) {
            $value = $this->input($field);
            if (is_string($value)) {
                $this->merge([$field => trim($value)]);
            }
        }

        foreach (['cpf', 'rg'] as $field) {
            $value = $this->input($field);
            if (is_string($value)) {
                $this->merge([$field => DocumentNormalizer::normalize($value)]);
            }
        }
    }

    public function toDto(): ListConsumptionCardsData
    {
        return new ListConsumptionCardsData(
            page: $this->integer('page', 1),
            perPage: $this->integer('per_page', 15),
            search: $this->stringOrNull('search'),
            name: $this->stringOrNull('name'),
            cpf: $this->stringOrNull('cpf'),
            rg: $this->stringOrNull('rg'),
            code: $this->stringOrNull('code'),
            qrCode: $this->stringOrNull('qr_code'),
        );
    }

    private function stringOrNull(string $key): ?string
    {
        $value = $this->input($key);

        return is_string($value) && $value !== '' ? $value : null;
    }
}
