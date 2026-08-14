<?php

namespace App\Models;

use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Services\Documents\DocumentNormalizer;
// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use InvalidArgumentException;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'responsible_name', 'email', 'password', 'user_type', 'cpf', 'rg', 'cnpj', 'phone', 'status', 'company_id'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected static function booted(): void
    {
        static::saving(function (User $user): void {
            $userType = $user->getAttribute('user_type');

            if (! $userType instanceof UserType) {
                throw new InvalidArgumentException('A valid user type is required.');
            }

            if (in_array($userType, [UserType::Admin, UserType::Seller, UserType::Client], true) && ! $user->cpf) {
                throw new InvalidArgumentException('CPF is required for admin, seller and client users.');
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
        return Attribute::make(set: DocumentNormalizer::normalize(...));
    }

    protected function cnpj(): Attribute
    {
        return Attribute::make(set: DocumentNormalizer::normalize(...));
    }

    protected function rg(): Attribute
    {
        return Attribute::make(set: DocumentNormalizer::normalize(...));
    }

    /**
     * Events created by this admin user.
     *
     * @return HasMany<Event, $this>
     */
    public function createdEvents(): HasMany
    {
        return $this->hasMany(Event::class, 'created_by');
    }

    /** @return BelongsTo<User, $this> */
    public function company(): BelongsTo
    {
        return $this->belongsTo(self::class, 'company_id');
    }

    /** @return HasMany<User, $this> */
    public function sellers(): HasMany
    {
        return $this->hasMany(self::class, 'company_id');
    }

    public function sellerInvitations(): HasMany
    {
        return $this->hasMany(SellerInvitation::class, 'seller_id');
    }

    public function sentSellerInvitations(): HasMany
    {
        return $this->hasMany(SellerInvitation::class, 'sender_id');
    }

    public function companyInvitations(): HasMany
    {
        return $this->hasMany(SellerInvitation::class, 'company_id');
    }

    public function sellerMemberships(): HasMany
    {
        return $this->hasMany(CompanySeller::class, 'seller_id');
    }

    public function companyMemberships(): HasMany
    {
        return $this->hasMany(CompanySeller::class, 'company_id');
    }

    public function collaboratingCompanies(): BelongsToMany
    {
        return $this->belongsToMany(self::class, 'company_seller', 'seller_id', 'company_id')->withPivot(['is_active', 'removed_at'])->withTimestamps();
    }

    public function collaborators(): BelongsToMany
    {
        return $this->belongsToMany(self::class, 'company_seller', 'company_id', 'seller_id')->withPivot(['is_active', 'removed_at'])->withTimestamps();
    }

    public function assignedEvents(): BelongsToMany
    {
        return $this->belongsToMany(Event::class, 'event_seller_assignments', 'seller_id', 'event_id')->withPivot(['is_active', 'removed_at'])->withTimestamps();
    }

    /** @return HasMany<ConsumptionCard, $this> */
    public function consumptionCards(): HasMany
    {
        return $this->hasMany(ConsumptionCard::class);
    }
}
