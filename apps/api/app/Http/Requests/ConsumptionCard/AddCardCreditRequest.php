<?php

namespace App\Http\Requests\ConsumptionCard;

use App\DTOs\ConsumptionCard\AddCardCreditData;
use Illuminate\Foundation\Http\FormRequest;

final class AddCardCreditRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'amount' => ['required', 'numeric', 'decimal:0,2', 'gt:0', 'max:9999999999.99'],
            'description' => ['nullable', 'string', 'max:255'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $description = $this->input('description');

        if (is_string($description)) {
            $description = trim($description);
            $this->merge(['description' => $description !== '' ? $description : null]);
        }
    }

    public function toDto(): AddCardCreditData
    {
        $description = $this->input('description');

        return new AddCardCreditData(
            amount: $this->string('amount')->toString(),
            description: is_string($description) ? $description : null,
        );
    }
}
