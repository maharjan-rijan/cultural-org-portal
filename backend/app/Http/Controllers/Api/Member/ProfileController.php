<?php

namespace App\Http\Controllers\Api\Member;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\UpdateAvatarRequest;
use App\Http\Requests\Profile\UpdatePasswordRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Support\AvatarProcessor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    /** PUT /me/profile -> { user }  (email, status, member number and roles can never be changed here) */
    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->update($request->safe()->only([
            'name',
            'phone',
            'gender',
            'date_of_birth',
            'occupation',
            'province',
            'district',
            'municipality',
            'ward_no',
            'address',
        ]));

        return $this->userResponse($user);
    }

    /** PUT /me/password { current_password, password, password_confirmation } */
    public function updatePassword(UpdatePasswordRequest $request): JsonResponse
    {
        $user = $request->user();

        if (! Hash::check($request->input('current_password'), $user->password)) {
            throw ValidationException::withMessages(['current_password' => ['The current password is not correct.']]);
        }

        $user->update(['password' => $request->input('password')]); // hashed by the model cast

        // Sign out every other device; keep this one.
        $user->tokens()->where('id', '!=', $user->currentAccessToken()?->id)->delete();

        return response()->json(['message' => 'Password changed.']);
    }

    /** POST /me/avatar (multipart: avatar) -> { user } */
    public function updateAvatar(UpdateAvatarRequest $request): JsonResponse
    {
        $user = $request->user();
        $disk = Storage::disk('public');

        $path = 'avatars/' . $user->id . '-' . Str::random(12) . '.webp'; // new name each time, so browsers never show a stale photo
        $disk->put($path, AvatarProcessor::toSquareWebp($request->file('avatar')->getRealPath()));

        if ($user->avatar_path) {
            $disk->delete($user->avatar_path);
        }
        $user->update(['avatar_path' => $path]);

        return $this->userResponse($user);
    }

    /** DELETE /me/avatar -> { user } */
    public function deleteAvatar(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->avatar_path) {
            Storage::disk('public')->delete($user->avatar_path);
            $user->update(['avatar_path' => null]);
        }

        return $this->userResponse($user);
    }

    private function userResponse($user): JsonResponse
    {
        return response()->json(['user' => new UserResource($user->fresh()->load('roles'))]);
    }
}
