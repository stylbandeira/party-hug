<?php

namespace App\Http\Requests\Profile;

use App\DTOs\Profile\UpdateProfileData;
use App\Enums\UserType;
use App\Models\User;
use App\Rules\UniqueDocument;
use App\Rules\ValidCnpj;
use App\Rules\ValidCpf;
use App\Services\Documents\DocumentNormalizer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $user = $this->authenticatedUser();
        $userType = $user->getAttribute('user_type');
        abort_unless($userType instanceof UserType, 500, 'Invalid user type.');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->getKey())],
            'cpf' => [
                'nullable',
                'string',
                Rule::requiredIf(in_array($userType, [UserType::Admin, UserType::Seller, UserType::Client], true)),
                Rule::requiredIf($userType === UserType::Company && ! $this->filled('cnpj')),
                new ValidCpf,
                UniqueDocument::cpf((int) $user->getKey()),
            ],
            'cnpj' => [
                Rule::prohibitedIf($userType !== UserType::Company),
                'nullable',
                'string',
                Rule::requiredIf($userType === UserType::Company && ! $this->filled('cpf')),
                new ValidCnpj,
                UniqueDocument::cnpj((int) $user->getKey()),
            ],
            'phone' => ['nullable', 'string', 'max:20'],
            'user_type' => ['prohibited'],
            'status' => ['prohibited'],
            'password' => ['prohibited'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $user = $this->user();

        if (! $user instanceof User) {
            return;
        }

        $this->merge([
            'name' => $this->input('name', $user->name),
            'email' => $this->normalizedEmail($this->input('email', $user->email)),
            'cpf' => $this->normalizedDocument($this->input('cpf', $user->cpf)),
            'cnpj' => $this->normalizedDocument($this->input('cnpj', $user->cnpj)),
            'phone' => $this->input('phone', $user->phone),
        ]);
    }

    public function toDto(): UpdateProfileData
    {
        return new UpdateProfileData(
            name: $this->string('name')->toString(),
            email: $this->string('email')->toString(),
            cpf: $this->stringOrNull('cpf'),
            cnpj: $this->stringOrNull('cnpj'),
            phone: $this->stringOrNull('phone'),
        );
    }

    private function authenticatedUser(): User
    {
        $user = $this->user();
        abort_unless($user instanceof User, 401);

        return $user;
    }

    private function normalizedEmail(mixed $email): mixed
    {
        return is_string($email) ? mb_strtolower(trim($email)) : $email;
    }

    private function normalizedDocument(mixed $document): mixed
    {
        return is_string($document) || $document === null
            ? DocumentNormalizer::normalize($document)
            : $document;
    }

    private function stringOrNull(string $key): ?string
    {
        $value = $this->input($key);

        return is_string($value) && $value !== '' ? $value : null;
    }
}
