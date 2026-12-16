<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SitePage;
use App\Support\Html;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Privacy policy: everyone reads it, the admin and super admin write it (privacy.manage). */
class PrivacyController extends Controller
{
    private function out(?SitePage $p): array
    {
        return ['title' => $p?->title ?? 'Privacy policy', 'body' => $p?->body ?? '', 'updated_at' => $p?->updated_at?->toIso8601String()];
    }

    /** GET /privacy */
    public function show(): JsonResponse
    {
        return response()->json(['data' => $this->out(SitePage::where('key', 'privacy')->first())]);
    }

    /** PUT /admin/privacy   { title, body } */
    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'body'  => ['nullable', 'string', 'max:100000'],
        ]);
        $page = SitePage::updateOrCreate(['key' => 'privacy'], [...$data, 'body' => Html::clean($data['body'] ?? null), 'updated_by' => $request->user()->id]);

        return response()->json(['data' => $this->out($page)]);
    }
}
