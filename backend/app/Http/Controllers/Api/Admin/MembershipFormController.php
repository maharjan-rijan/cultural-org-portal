<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Support\MembershipForm;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Chairperson and super admin: open or close the public membership form (membership-form.manage). */
class MembershipFormController extends Controller
{
    /** GET /admin/membership-form */
    public function show(): JsonResponse
    {
        return response()->json(['data' => MembershipForm::status()]);
    }

    /** PUT /admin/membership-form   { open, opens_at?, closes_at?, message? } */
    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'open' => ['required', 'boolean'],
            'opens_at' => ['nullable', 'date'],
            'closes_at' => ['nullable', 'date', 'after:opens_at'],
            'message' => ['nullable', 'string', 'max:500'],
        ]);
        MembershipForm::save($data, $request->user()->id);

        return response()->json(['data' => MembershipForm::status()]);
    }
}
