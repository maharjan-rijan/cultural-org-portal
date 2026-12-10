<?php

namespace App\Providers;

use App\Support\Permissions;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $this->registerGates();
        $this->registerRateLimiters();

        // Password reset e-mails link to the React page, not to a Laravel route.
        ResetPassword::createUrlUsing(fn($user, string $token) => rtrim(config('cms.frontend_url'), '/')
            . '/reset-password?token=' . $token . '&email=' . urlencode($user->getEmailForPasswordReset()));
    }

    private function registerGates(): void
    {
        Gate::before(fn($user) => $user->hasRole('super-admin') ? true : null);

        foreach (Permissions::map() as $permission => $roles) {
            Gate::define($permission, fn($user) => $user->hasAnyRole($roles));
        }
    }

    private function registerRateLimiters(): void
    {
        RateLimiter::for('login', fn(Request $r) => Limit::perMinute(5)
            ->by(Str::lower((string) $r->input('identifier')) . '|' . $r->ip()));

        RateLimiter::for('register', fn(Request $r) => Limit::perHour(10)->by($r->ip()));

        RateLimiter::for('auth-mail', fn(Request $r) => Limit::perMinute(3)
            ->by(Str::lower((string) $r->input('email')) . '|' . $r->ip()));
    }
}
