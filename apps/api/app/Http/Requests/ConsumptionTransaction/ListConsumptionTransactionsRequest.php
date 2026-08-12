<?php

namespace App\Http\Requests\ConsumptionTransaction;

use App\DTOs\ConsumptionTransaction\ListConsumptionTransactionsData;
use App\Enums\UserType;
use App\Models\ConsumptionCard;
use Illuminate\Foundation\Http\FormRequest;

class ListConsumptionTransactionsRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $card = $this->route('card');
        $userType = $user?->getAttribute('user_type');

        return $user !== null
            && $card instanceof ConsumptionCard
            && ($userType === UserType::Admin || $user->getKey() === $card->user_id);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }

    public function toDto(): ListConsumptionTransactionsData
    {
        return new ListConsumptionTransactionsData(
            page: $this->integer('page', 1),
            perPage: $this->integer('per_page', 15),
        );
    }
}
