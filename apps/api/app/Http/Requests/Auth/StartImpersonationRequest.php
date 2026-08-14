<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

final class StartImpersonationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['company_id' => ['required', 'integer', 'exists:users,id']];
    }

    public function companyId(): int
    {
        return $this->integer('company_id');
    }
}
