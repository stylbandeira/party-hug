<?php

namespace App\Http\Requests\Seller;

use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Rules\UniqueDocument;
use App\Rules\ValidCpf;
use App\Services\Documents\DocumentNormalizer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

final class SaveSellerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $sellerId = $this->route('seller')?->getKey();

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($sellerId)],
            'password' => [$sellerId ? 'nullable' : 'required', 'confirmed', Password::defaults()],
            'cpf' => ['required', 'string', new ValidCpf, UniqueDocument::cpf($sellerId)],
            'phone' => ['nullable', 'string', 'max:20'],
            'company_id' => ['required', 'integer', Rule::exists('users', 'id')->where('user_type', UserType::Company->value)],
            'status' => ['sometimes', Rule::enum(UserStatus::class)],
        ];
    }

    protected function prepareForValidation(): void
    {
        $cpf = $this->input('cpf');
        $this->merge([
            'email' => mb_strtolower(trim((string) $this->input('email'))),
            'cpf' => DocumentNormalizer::normalize(is_string($cpf) ? $cpf : null),
        ]);
    }

    /** @return array<string, mixed> */
    public function payload(): array
    {
        $data = $this->validated();
        unset($data['password_confirmation']);

        if (empty($data['password'])) {
            unset($data['password']);
        }

        return $data;
    }
}
