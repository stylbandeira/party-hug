<?php

namespace App\Http\Requests\Auth;

use App\DTOs\Auth\RegisterEstablishmentData;
use App\Rules\UniqueDocument;
use App\Rules\ValidCnpj;
use App\Rules\ValidCpf;
use App\Services\Documents\DocumentNormalizer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

final class RegisterEstablishmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'establishment_name' => ['required', 'string', 'max:255'],
            'responsible_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:20'],
            'document_type' => ['required', 'in:cpf,cnpj'],
            'cpf' => ['nullable', 'required_if:document_type,cpf', 'prohibited_if:document_type,cnpj', new ValidCpf, UniqueDocument::cpf()],
            'cnpj' => ['nullable', 'required_if:document_type,cnpj', 'prohibited_if:document_type,cpf', new ValidCnpj, UniqueDocument::cnpj()],
            'password' => ['required', 'confirmed', Password::defaults()],
            'terms_accepted' => ['accepted'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'email' => is_string($this->input('email')) ? mb_strtolower(trim($this->input('email'))) : $this->input('email'),
            'cpf' => DocumentNormalizer::normalize($this->input('cpf')),
            'cnpj' => DocumentNormalizer::normalize($this->input('cnpj')),
        ]);
    }

    public function toDto(): RegisterEstablishmentData
    {
        return new RegisterEstablishmentData(
            establishmentName: $this->string('establishment_name')->toString(),
            responsibleName: $this->string('responsible_name')->toString(),
            email: $this->string('email')->toString(),
            phone: $this->string('phone')->toString(),
            password: $this->string('password')->toString(),
            cpf: $this->stringOrNull('cpf'),
            cnpj: $this->stringOrNull('cnpj'),
        );
    }

    private function stringOrNull(string $key): ?string
    {
        $value = $this->input($key);

        return is_string($value) && $value !== '' ? $value : null;
    }
}
