<?php

namespace App\Http\Requests\Company;

use App\Enums\UserStatus;
use App\Rules\UniqueDocument;
use App\Rules\ValidCnpj;
use App\Rules\ValidCpf;
use App\Services\Documents\DocumentNormalizer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

final class SaveCompanyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $companyId = $this->route('company')?->getKey();

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($companyId)],
            'password' => [$companyId ? 'nullable' : 'required', 'confirmed', Password::defaults()],
            'cpf' => ['nullable', 'string', 'required_without:cnpj', new ValidCpf, UniqueDocument::cpf($companyId)],
            'cnpj' => ['nullable', 'string', 'required_without:cpf', new ValidCnpj, UniqueDocument::cnpj($companyId)],
            'phone' => ['nullable', 'string', 'max:20'],
            'status' => ['sometimes', Rule::enum(UserStatus::class)],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'email' => mb_strtolower(trim((string) $this->input('email'))),
            'cpf' => DocumentNormalizer::normalize($this->stringValue('cpf')),
            'cnpj' => DocumentNormalizer::normalize($this->stringValue('cnpj')),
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

    private function stringValue(string $key): ?string
    {
        $value = $this->input($key);

        return is_string($value) ? $value : null;
    }
}
