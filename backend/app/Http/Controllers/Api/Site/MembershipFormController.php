<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Support\MembershipForm;
use Illuminate\Http\JsonResponse;

class MembershipFormController extends Controller
{
    /** GET /membership/form-status   (public) { is_open, message, opens_at, closes_at } */
    public function show(): JsonResponse
    {
        $s = MembershipForm::status();

        return response()->json(['data' => ['is_open' => $s['is_open'], 'message' => $s['message'], 'opens_at' => $s['opens_at'], 'closes_at' => $s['closes_at']]]);
    }
}
