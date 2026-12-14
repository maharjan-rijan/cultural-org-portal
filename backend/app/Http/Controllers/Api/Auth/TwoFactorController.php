<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Mail\TwoFactorCodeMail;
use App\Support\TwoFactor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class TwoFactorController extends Controller
{
    /** GET /auth/two-factor   { required, passed, email } */
    public function status(Request $request): array
    {
        $user = $request->user();

        return ['required' => TwoFactor::required($user), 'passed' => TwoFactor::passed($request), 'email' => $this->mask($user->email)];
    }

    /** POST /auth/two-factor/send */
    public function send(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_unless(TwoFactor::required($user), 404);

        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        Cache::put(TwoFactor::codeKey($user->id), Hash::make($code), now()->addMinutes(TwoFactor::CODE_MINUTES));
        Cache::forget(TwoFactor::triesKey($user->id));
        Mail::to($user->email)->send(new TwoFactorCodeMail($code));

        return response()->json(['message' => 'We sent a code to '.$this->mask($user->email).'.']);
    }

    /** POST /auth/two-factor/verify   { code } */
    public function verify(Request $request): array
    {
        $user = $request->user();
        abort_unless(TwoFactor::required($user), 404);
        $data = $request->validate(['code' => ['required', 'digits:6']]);

        $hash = Cache::get(TwoFactor::codeKey($user->id));
        $tries = (int) Cache::get(TwoFactor::triesKey($user->id), 0);
        if (! $hash || $tries >= TwoFactor::MAX_TRIES) {
            throw ValidationException::withMessages(['code' => 'This code has expired. Ask for a new one.']);
        }
        if (! Hash::check($data['code'], $hash)) {
            Cache::put(TwoFactor::triesKey($user->id), $tries + 1, now()->addMinutes(TwoFactor::CODE_MINUTES));
            throw ValidationException::withMessages(['code' => 'That code is not correct.']);
        }

        Cache::forget(TwoFactor::codeKey($user->id));
        Cache::forget(TwoFactor::triesKey($user->id));
        TwoFactor::markPassed($request);

        return ['required' => true, 'passed' => true];
    }

    private function mask(string $email): string
    {
        [$name, $domain] = explode('@', $email) + [1 => ''];

        return mb_substr($name, 0, 2).str_repeat('*', max(mb_strlen($name) - 2, 1)).'@'.$domain;
    }
}
