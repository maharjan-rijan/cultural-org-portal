<?php

namespace App\Http\Middleware;

use App\Support\MembershipForm;
use Closure;
use Illuminate\Http\Request;

/** The public membership form accepts applications only while the chairperson has it open (see App\Support\MembershipForm). */
class EnsureMembershipFormOpen
{
    public function handle(Request $request, Closure $next)
    {
        if (! MembershipForm::isOpen()) {
            return response()->json(['message' => MembershipForm::status()['message'], 'code' => 'form_closed'], 403);
        }

        return $next($request);
    }
}
