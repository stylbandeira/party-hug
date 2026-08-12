<?php

namespace App\Http\Requests\Event;

use App\DTOs\Event\ListEventHistoryData;
use App\Enums\EventStatus;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ListEventHistoryRequest extends FormRequest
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
            'name' => ['sometimes', 'string', 'max:255'],
            'date_from' => ['sometimes', 'date_format:Y-m-d'],
            'date_to' => ['sometimes', 'date_format:Y-m-d', 'after_or_equal:date_from'],
            'status' => ['sometimes', Rule::enum(EventStatus::class)],
        ];
    }

    protected function prepareForValidation(): void
    {
        $name = $this->input('name');
        if (is_string($name)) {
            $this->merge(['name' => preg_replace('/\s+/', ' ', trim($name))]);
        }
    }

    public function toDto(): ListEventHistoryData
    {
        $name = $this->stringOrNull('name');
        $dateFrom = $this->stringOrNull('date_from');
        $dateTo = $this->stringOrNull('date_to');
        $status = $this->stringOrNull('status');

        return new ListEventHistoryData(
            page: $this->integer('page', 1),
            perPage: $this->integer('per_page', 15),
            name: $name,
            dateFrom: $dateFrom ? CarbonImmutable::createFromFormat('!Y-m-d', $dateFrom, config('app.timezone')) : null,
            dateTo: $dateTo ? CarbonImmutable::createFromFormat('!Y-m-d', $dateTo, config('app.timezone')) : null,
            status: $status ? EventStatus::from($status) : null,
        );
    }

    private function stringOrNull(string $key): ?string
    {
        $value = $this->input($key);

        return is_string($value) && $value !== '' ? $value : null;
    }
}
