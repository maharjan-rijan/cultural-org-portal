<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Http\Requests\Site\StoreApplicationRequest;
use App\Models\MembershipApplication;
use Illuminate\Http\JsonResponse;

class MembershipApplicationController extends Controller
{
    /** POST /membership/applications  (public) */
    public function store(StoreApplicationRequest $request): JsonResponse
    {
        if (filled($request->input('website'))) { // bot filled the hidden field: pretend it worked
            return response()->json(['message' => 'Application received.', 'reference' => 'APP-000000'], 201);
        }

        $application = MembershipApplication::create($request->safe()->except('website'));
        $application->forceFill(['reference' => 'APP-'.str_pad((string) $application->id, 6, '0', STR_PAD_LEFT)])->save();

        return response()->json(['message' => 'Application received.', 'reference' => $application->reference], 201);
    }
}
