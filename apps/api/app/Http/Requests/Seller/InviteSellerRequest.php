<?php

namespace App\Http\Requests\Seller;

use App\DTOs\Seller\InviteSellerData;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

final class InviteSellerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    public function rules(): array
    {
        return ['email' => ['required', 'email:rfc', 'max:255']];
    }

    protected function prepareForValidation(): void
    {
        $value = $this->input('email');
        $this->merge(['email' => is_string($value) ? mb_strtolower(trim($value)) : $value]);
    }

    public function toDto(): InviteSellerData
    {
        return new InviteSellerData($this->string('email')->toString());
    }

    public function actor(): User
    {
        return $this->user();
    }
}
