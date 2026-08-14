<?php

namespace App\Http\Requests\Seller;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class RespondSellerInvitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    public function rules(): array
    {
        return ['response' => ['required', Rule::in(['accepted', 'rejected'])]];
    }

    public function responseValue(): string
    {
        return $this->string('response')->toString();
    }

    public function actor(): User
    {
        return $this->user();
    }
}
