<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Verified;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class EmailVerificationController extends Controller
{
    /** GET /auth/email/verify/{id}/{hash}  (signed link from the e-mail) -> redirects to the React login page */
    public function verify(Request $request, int $id, string $hash): RedirectResponse
    {
        $login = rtrim(config('cms.frontend_url'), '/').'/login';
        $user = User::find($id);

        if (! $user || ! hash_equals(sha1($user->getEmailForVerification()), $hash)) {
            return redirect($login.'?verified=0');
        }

        if (! $user->hasVerifiedEmail() && $user->markEmailAsVerified()) {
            event(new Verified($user));
        }

        return redirect($login.'?verified=1');
    }

    /** POST /auth/email/resend  { email }  (same answer whether or not the account exists) */
    public function resend(Request $request): JsonResponse
    {
        $request->validate(['email' => ['required', 'email']]);

        $user = User::where('email', mb_strtolower($request->input('email')))->first();

        if ($user && ! $user->hasVerifiedEmail()) {
            $user->sendEmailVerificationNotification();
        }

        return response()->json(['message' => 'If the account exists and is not verified, a new link was sent.']);
    }
}
