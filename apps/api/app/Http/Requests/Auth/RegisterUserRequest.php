<?php

namespace App\Http\Requests\Auth;

use App\DTOs\Auth\RegisterUserData;
use App\Enums\UserType;
use App\Rules\UniqueDocument;
use App\Rules\ValidCnpj;
use App\Rules\ValidCpf;
use App\Services\Documents\DocumentNormalizer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class RegisterUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', Password::defaults()],
            'user_type' => ['required', Rule::in([
                UserType::Admin->value,
                UserType::Company->value,
                UserType::Client->value,
                UserType::Seller->value,
            ])],
            'cpf' => [
                'nullable',
                'string',
                'required_if:user_type,admin,client,seller',
                'required_without:cnpj',
                new ValidCpf,
                UniqueDocument::cpf(),
            ],
            'cnpj' => [
                'nullable',
                'string',
                Rule::requiredIf(fn (): bool => $this->input('user_type') === UserType::Company->value && ! $this->filled('cpf')),
                new ValidCnpj,
                UniqueDocument::cnpj(),
            ],
            'phone' => ['nullable', 'string', 'max:20'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'email' => $this->normalizedEmail(),
            'cpf' => DocumentNormalizer::normalize($this->stringValue('cpf')),
            'cnpj' => DocumentNormalizer::normalize($this->stringValue('cnpj')),
        ]);
    }

    public function toDto(): RegisterUserData
    {
        return new RegisterUserData(
            name: $this->string('name')->toString(),
            email: $this->string('email')->toString(),
            password: $this->string('password')->toString(),
            userType: UserType::from($this->string('user_type')->toString()),
            cpf: $this->stringOrNull('cpf'),
            cnpj: $this->stringOrNull('cnpj'),
            phone: $this->stringOrNull('phone'),
        );
    }

    private function stringOrNull(string $key): ?string
    {
        $value = $this->input($key);

        return is_string($value) && $value !== '' ? $value : null;
    }

    private function stringValue(string $key): ?string
    {
        $value = $this->input($key);

        return is_string($value) ? $value : null;
    }

    private function normalizedEmail(): mixed
    {
        $email = $this->input('email');

        return is_string($email) ? mb_strtolower(trim($email)) : $email;
    }
}
