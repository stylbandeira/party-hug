<?php

namespace App\Providers;

use App\Authorization\Report;
use App\Enums\UserStatus;
use App\Enums\UserType;
use App\Models\CardTransaction;
use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use App\Models\Event;
use App\Models\TicketBatch;
use App\Models\TicketType;
use App\Models\User;
use App\Policies\CardPolicy;
use App\Policies\EventPolicy;
use App\Policies\ReportPolicy;
use App\Policies\TicketPolicy;
use App\Policies\TransactionPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::define('access-web', static fn (User $user): bool => $user->getAttribute('status') === UserStatus::Active
            && in_array($user->getAttribute('user_type'), [UserType::Admin, UserType::Company, UserType::Client], true)
        );
        Gate::define('start-impersonation', static fn (User $user): bool => $user->getAttribute('status') === UserStatus::Active
            && $user->getAttribute('user_type') === UserType::Admin
        );

        Gate::policy(Event::class, EventPolicy::class);
        Gate::policy(ConsumptionCard::class, CardPolicy::class);
        Gate::policy(TicketType::class, TicketPolicy::class);
        Gate::policy(TicketBatch::class, TicketPolicy::class);
        Gate::policy(ConsumptionTransaction::class, TransactionPolicy::class);
        Gate::policy(CardTransaction::class, TransactionPolicy::class);
        Gate::policy(Report::class, ReportPolicy::class);

        Password::defaults(fn (): Password => Password::min(8)
            ->mixedCase()
            ->numbers()
            ->symbols());
    }
}
