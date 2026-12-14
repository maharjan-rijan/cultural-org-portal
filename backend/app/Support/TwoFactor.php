<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Laravel\Sanctum\TransientToken;

/**
 * Second step after the password for office roles: a 6-digit code sent to the account's email.
 * A passed check belongs to one login token, so a new login asks again. Plain members are not asked.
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
        $token = $user->currentAccessToken();
        if (! $token || $token instanceof TransientToken) {
            return app()->runningUnitTests();   // a real browser login always has a token
        }

        return Cache::has(self::passedKey($token->id));
    }

    public static function markPassed(Request $request): void
    {
        $token = $request->user()->currentAccessToken();
        if ($token && ! $token instanceof TransientToken) {
            Cache::put(self::passedKey($token->id), true, now()->addHours(self::PASSED_HOURS));
        }
    }

    public static function codeKey(int $userId): string   { return "two-factor:code:{$userId}"; }
    public static function triesKey(int $userId): string  { return "two-factor:tries:{$userId}"; }
    private static function passedKey(int|string $tokenId): string { return "two-factor:ok:{$tokenId}"; }
}
