<?php

namespace App\Http\Requests\Seller;

use App\DTOs\Seller\CreateSellerOrderData;
use App\DTOs\Seller\CreateSellerOrderItemData;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

final class CreateSellerOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    public function rules(): array
    {
        return [
            'idempotency_key' => ['required', 'string', 'max:100'],
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.event_product_id' => ['required', 'integer', 'distinct'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:1000'],
            'items.*.expected_unit_price' => ['required', 'decimal:0,2', 'min:0'],
        ];
    }

    public function toDto(): CreateSellerOrderData
    {
        /** @var array<int, array{event_product_id: int, quantity: int, expected_unit_price: int|float|string}> $items */
        $items = $this->validated('items');

        return new CreateSellerOrderData(
            idempotencyKey: $this->string('idempotency_key')->toString(),
            items: array_map(
                fn (array $item): CreateSellerOrderItemData => new CreateSellerOrderItemData(
                    eventProductId: (int) $item['event_product_id'],
                    quantity: (int) $item['quantity'],
                    expectedUnitPrice: (string) $item['expected_unit_price'],
                ),
                $items,
            ),
        );
    }

    public function actor(): User
    {
        return $this->user();
    }
}
