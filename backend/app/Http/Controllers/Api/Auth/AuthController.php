<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;

class AuthController extends Controller
{
    /** POST /auth/register  { name, email, phone, password, password_confirmation } */
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            ...$request->safe()->only(['name', 'email', 'phone', 'password']),
            'status' => 'active',
        ]);

        Role::findOrCreate('member', 'web');
        $user->assignRole('member');

        event(new Registered($user)); // sends the verification e-mail

        return response()->json(['message' => 'Account created. Check your email to verify it.'], 201);
    }

    /** POST /auth/login  { identifier (email or mobile), password } -> { token, user } */
    public function login(LoginRequest $request): JsonResponse
    {
        $id = $request->string('identifier')->toString();

        $user = User::query()
            ->where(str_contains($id, '@') ? 'email' : 'phone', $id)
            ->first();

        if (! $user || ! Hash::check($request->input('password'), $user->password)) {
            throw ValidationException::withMessages(['identifier' => [__('auth.failed')]]);
        }

        if (! $user->hasVerifiedEmail()) {
            return response()->json(['message' => 'Please verify your email before signing in.'], 403);
        }

        if (! $user->isActive()) {
            return response()->json(['message' => 'Your account is suspended. Please contact the office.'], 403);
        }

        $user->forceFill(['last_login_at' => now(), 'last_login_ip' => $request->ip()])->save();

        $token = $user->createToken('web', ['*'], now()->addDays(config('cms.token_days')))->plainTextToken;

        return response()->json([
            'token' => $token,
            'user'  => new UserResource($user->load('roles')),
        ]);
    }

    /** POST /auth/logout  (revokes the token used for this request) */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Signed out.']);
    }

    /** GET /me -> { user } */
    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => new UserResource($request->user()->load('roles'))]);
    }
}
