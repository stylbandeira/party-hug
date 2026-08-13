<?php

namespace App\Http\Requests\Report;

use App\DTOs\Report\SalesReportFiltersData;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;

final class SalesReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'date_from' => ['sometimes', 'date_format:Y-m-d'],
            'date_to' => ['sometimes', 'date_format:Y-m-d', 'after_or_equal:date_from'],
            'event_id' => ['sometimes', 'integer', 'exists:events,id'],
            'card_id' => ['sometimes', 'integer', 'exists:consumption_cards,id'],
        ];
    }

    public function toDto(): SalesReportFiltersData
    {
        $dateFrom = $this->stringOrNull('date_from');
        $dateTo = $this->stringOrNull('date_to');

        return new SalesReportFiltersData(
            dateFrom: $dateFrom ? CarbonImmutable::createFromFormat('!Y-m-d', $dateFrom, config('app.timezone')) : null,
            dateTo: $dateTo ? CarbonImmutable::createFromFormat('!Y-m-d', $dateTo, config('app.timezone')) : null,
            eventId: $this->has('event_id') ? $this->integer('event_id') : null,
            cardId: $this->has('card_id') ? $this->integer('card_id') : null,
        );
    }

    private function stringOrNull(string $key): ?string
    {
        $value = $this->input($key);

        return is_string($value) && $value !== '' ? $value : null;
    }
}
