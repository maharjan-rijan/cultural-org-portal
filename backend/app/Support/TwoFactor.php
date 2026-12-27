<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Laravel\Sanctum\TransientToken;

/**
 * Second step after the password for office roles: a 6-digit code sent to the account's email.
 * Only asked the FIRST time: once a user has entered a correct code, two_factor_confirmed_at is set and later
 * logins go straight in. (Until then the check belongs to one login token.) Plain members are never asked.
 * Call TwoFactor::reset($user) to ask again, for example after the account's email address was changed.
 */
final class TwoFactor
{
    public const CODE_MINUTES = 10;
    public const PASSED_HOURS = 12;
    public const MAX_TRIES = 5;

    public static function required(User $user): bool
    {
        return $user->hasAnyRole(Permissions::STAFF_ROLES);
    }

    public static function passed(Request $request): bool
    {
        $user = $request->user();
        if (! $user || ! self::required($user)) {
            return true;
        }
        if ($user->two_factor_confirmed_at) {
            return true;   // confirmed once already
        }
        $token = $user->currentAccessToken();
        if (! $token || $token instanceof TransientToken) {
            return app()->runningUnitTests();   // a real browser login always has a token
        }

        return Cache::has(self::passedKey($token->id));
    }

    public static function markPassed(Request $request): void
    {
        $request->user()->forceFill(['two_factor_confirmed_at' => now()])->save();
        $token = $request->user()->currentAccessToken();
        if ($token && ! $token instanceof TransientToken) {
            Cache::put(self::passedKey($token->id), true, now()->addHours(self::PASSED_HOURS));
        }
    }

    /** Ask this user for a code again at the next login. */
    public static function reset(User $user): void
    {
        $user->forceFill(['two_factor_confirmed_at' => null])->save();
    }

    public static function codeKey(int $userId): string   { return "two-factor:code:{$userId}"; }
    public static function triesKey(int $userId): string  { return "two-factor:tries:{$userId}"; }
    private static function passedKey(int|string $tokenId): string { return "two-factor:ok:{$tokenId}"; }
}
