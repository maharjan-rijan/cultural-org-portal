<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;

/** Public check of a membership number. Gives only what is printed on the card: no phone, email or address. */
class VerifyController extends Controller
{
    /** GET /verify/{memberNo} */
    public function show(string $memberNo): JsonResponse
    {
        $user = User::with('branch')->where('member_no', trim($memberNo))->first();
        if (! $user) {
            return response()->json(['data' => ['found' => false]]);
        }

        $state = $user->status !== 'active' ? 'suspended' : ($user->membershipIsValid() ? 'valid' : 'expired');

        return response()->json(['data' => [
            'found'      => true,
            'member_no'  => $user->member_no,
            'name'       => $user->name,
            'branch'     => $user->branch?->name,
            'state'      => $state,                                   // valid | expired | suspended
            'expires_at' => $user->membership_expires_at?->toDateString(),
        ]]);
    }
}
