<?php

namespace App\Http\Middleware;

use App\Support\TwoFactor;
use Closure;
use Illuminate\Http\Request;

/** Office roles must have entered the emailed code (the first time they log in) before the dashboard API answers. */
class RequireTwoFactor
{
    public function handle(Request $request, Closure $next)
    {
        if (! TwoFactor::passed($request)) {
            return response()->json(['message' => 'Enter the code we emailed you to continue.', 'code' => 'two_factor_required'], 403);
        }

        return $next($request);
    }
}
