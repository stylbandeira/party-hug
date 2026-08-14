<?php

namespace Database\Factories;

use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'user_type' => UserType::Client,
            'cpf' => '11144477735',
            'rg' => fake()->unique()->numerify('#########'),
            'cnpj' => null,
            'phone' => fake()->numerify('819########'),
            'status' => UserStatus::Active,
            'remember_token' => Str::random(10),
        ];
    }

    public function admin(): static
    {
        return $this->state(fn (array $attributes) => [
            'user_type' => UserType::Admin,
            'cpf' => '52998224725',
            'cnpj' => null,
        ]);
    }

    public function company(): static
    {
        return $this->state(fn (array $attributes) => [
            'user_type' => UserType::Company,
            'cpf' => null,
            'cnpj' => '11222333000181',
        ]);
    }

    public function client(): static
    {
        return $this->state(fn (array $attributes) => [
            'user_type' => UserType::Client,
            'cpf' => '11144477735',
            'cnpj' => null,
        ]);
    }

    public function seller(): static
    {
        return $this->state(fn (array $attributes) => [
            'user_type' => UserType::Seller,
            'cpf' => '93541134780',
            'cnpj' => null,
        ]);
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => UserStatus::Inactive,
        ]);
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
