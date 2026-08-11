<?php

namespace App\Http\Requests\Auth;

use App\DTOs\Auth\RegisterUserData;
use App\Enums\UserType;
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
            'password' => ['required', 'confirmed', Password::min(8)->mixedCase()->numbers()],
            'user_type' => ['required', Rule::enum(UserType::class)],
            'cpf' => ['nullable', 'string', 'required_if:user_type,admin,client', 'required_without:cnpj'],
            'cnpj' => [
                'nullable',
                'string',
                Rule::requiredIf(fn (): bool => $this->input('user_type') === UserType::Company->value && ! $this->filled('cpf')),
            ],
            'phone' => ['nullable', 'string', 'max:20'],
        ];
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
}
