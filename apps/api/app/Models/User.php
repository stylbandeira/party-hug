<?php

namespace App\Models;

use App\Enums\UserStatus;
use App\Enums\UserType;
// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use InvalidArgumentException;

#[Fillable(['name', 'email', 'password', 'user_type', 'cpf', 'cnpj', 'phone', 'status'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected static function booted(): void
    {
        static::saving(function (User $user): void {
            $userType = $user->getAttribute('user_type');

            if (! $userType instanceof UserType) {
                throw new InvalidArgumentException('A valid user type is required.');
            }

            if (in_array($userType, [UserType::Admin, UserType::Client], true) && ! $user->cpf) {
                throw new InvalidArgumentException('CPF is required for admin and client users.');
            }

            if ($userType === UserType::Company && ! $user->cpf && ! $user->cnpj) {
                throw new InvalidArgumentException('CPF or CNPJ is required for company users.');
            }
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'status' => UserStatus::class,
            'user_type' => UserType::class,
        ];
    }

    protected function cpf(): Attribute
    {
        return Attribute::make(set: fn (?string $value): ?string => self::normalizeDocument($value));
    }

    protected function cnpj(): Attribute
    {
        return Attribute::make(set: fn (?string $value): ?string => self::normalizeDocument($value));
    }

    private static function normalizeDocument(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $digits = preg_replace('/\D+/', '', $value);

        return $digits !== '' ? $digits : null;
    }
}
