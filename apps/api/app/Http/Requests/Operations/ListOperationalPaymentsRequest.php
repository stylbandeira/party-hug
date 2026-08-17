<?php

namespace App\Http\Requests\Operations;

use App\DTOs\Operations\ListOperationalPaymentsData;
use App\Enums\SellerOrderStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ListOperationalPaymentsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:date_from'],
            'event_id' => ['nullable', 'integer'],
            'seller_id' => ['nullable', 'integer'],
            'status' => ['nullable', Rule::in([...array_column(SellerOrderStatus::cases(), 'value'), 'payment_failed'])],
            'search' => ['nullable', 'string', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ];
    }

    public function toDto(): ListOperationalPaymentsData
    {
        return new ListOperationalPaymentsData(
            dateFrom: $this->stringOrNull('date_from'),
            dateTo: $this->stringOrNull('date_to'),
            eventId: $this->integerOrNull('event_id'),
            sellerId: $this->integerOrNull('seller_id'),
            status: $this->stringOrNull('status'),
            search: $this->stringOrNull('search'),
            page: $this->integer('page', 1),
            perPage: $this->integer('per_page', 20),
        );
    }

    private function integerOrNull(string $key): ?int
    {
        return $this->filled($key) ? $this->integer($key) : null;
    }

    private function stringOrNull(string $key): ?string
    {
        $value = $this->input($key);

        return is_string($value) && $value !== '' ? $value : null;
    }
}
