<?php

namespace App\Http\Requests\Event;

use App\DTOs\Event\ListEventsData;
use App\Enums\EventStatus;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ListEventsRequest extends FormRequest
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
            'status' => ['sometimes', Rule::enum(EventStatus::class)],
            'date' => ['sometimes', 'date_format:Y-m-d'],
            'search' => ['sometimes', 'string', 'max:255'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $search = $this->input('search');

        if (is_string($search)) {
            $this->merge(['search' => trim($search)]);
        }
    }

    public function toDto(): ListEventsData
    {
        $status = $this->stringOrNull('status');
        $date = $this->stringOrNull('date');

        return new ListEventsData(
            page: $this->integer('page', 1),
            perPage: $this->integer('per_page', 15),
            status: $status ? EventStatus::from($status) : null,
            date: $date ? CarbonImmutable::createFromFormat('!Y-m-d', $date, config('app.timezone')) : null,
            search: $this->stringOrNull('search'),
        );
    }

    private function stringOrNull(string $key): ?string
    {
        $value = $this->input($key);

        return is_string($value) && $value !== '' ? $value : null;
    }
}
