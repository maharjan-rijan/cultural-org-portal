<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use Illuminate\Http\JsonResponse;

class BranchController extends Controller
{
    /** GET /branches  (public: used by the membership form) */
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Branch::orderBy('province')->orderBy('name')->get(['id', 'name', 'province', 'district']),
        ]);
    }
}
