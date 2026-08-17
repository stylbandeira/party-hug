<?php

namespace App\Http\Requests\Operations;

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
}
