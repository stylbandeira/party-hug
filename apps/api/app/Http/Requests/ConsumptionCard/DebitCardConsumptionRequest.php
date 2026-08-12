<?php

namespace App\Http\Requests\ConsumptionCard;

use App\DTOs\ConsumptionCard\DebitCardConsumptionData;
use App\DTOs\ConsumptionCard\DebitConsumptionItemData;
use Illuminate\Foundation\Http\FormRequest;

final class DebitCardConsumptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.event_product_id' => ['required', 'integer', 'distinct', 'exists:event_products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:10000'],
        ];
    }

    public function toDto(): DebitCardConsumptionData
    {
        /** @var list<array{event_product_id: int, quantity: int}> $items */
        $items = $this->validated('items');

        return new DebitCardConsumptionData(array_map(
            fn (array $item): DebitConsumptionItemData => new DebitConsumptionItemData(
                eventProductId: $item['event_product_id'],
                quantity: $item['quantity'],
            ),
            $items,
        ));
    }
}
