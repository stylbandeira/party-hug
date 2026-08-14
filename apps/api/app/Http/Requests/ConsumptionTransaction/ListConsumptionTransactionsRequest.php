<?php

namespace App\Http\Requests\ConsumptionTransaction;

use App\DTOs\ConsumptionTransaction\ListConsumptionTransactionsData;
use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

class ListConsumptionTransactionsRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $card = $this->route('card');

        return $user instanceof User
            && $card instanceof ConsumptionCard
            && Gate::forUser($user)->allows('viewAny', [ConsumptionTransaction::class, $card]);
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
