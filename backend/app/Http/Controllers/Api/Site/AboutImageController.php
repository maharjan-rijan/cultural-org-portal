<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Api\Admin\AdminAboutImageController as Admin;
use App\Http\Controllers\Controller;
use App\Models\AboutImage;
use Illuminate\Http\JsonResponse;

class AboutImageController extends Controller
{
    /** GET /about/images */
    public function index(): JsonResponse
    {
        return response()->json(['data' => AboutImage::orderBy('sort')->orderBy('id')->get()->map(fn ($i) => Admin::format($i))]);
    }
}
