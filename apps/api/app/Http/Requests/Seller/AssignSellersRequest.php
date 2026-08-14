<?php

namespace App\Http\Requests\Seller;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

final class AssignSellersRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    public function rules(): array
    {
        return ['seller_ids' => ['required', 'array', 'min:1'], 'seller_ids.*' => ['integer', 'distinct', 'exists:users,id']];
    }

    public function sellerIds(): array
    {
        return array_map('intval', $this->array('seller_ids'));
    }

    public function actor(): User
    {
        return $this->user();
    }
}
