<?php

namespace App\Http\Requests\Checkout;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

final class AuthorizeCheckoutSessionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    public function rules(): array
    {
        return ['card_id' => ['required', 'integer', 'exists:consumption_cards,id']];
    }

    public function cardId(): int
    {
        return $this->integer('card_id');
    }

    public function actor(): User
    {
        return $this->user();
    }
}
