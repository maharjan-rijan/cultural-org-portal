<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Http\Resources\DownloadResource;
use App\Models\DownloadFile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DownloadController extends Controller
{
    /** GET /downloads?category=&q= */
    public function index(Request $request)
    {
        $rows = DownloadFile::query()
            ->when($request->query('category'), fn ($q, $c) => $q->where('category', $c))
            ->when($request->query('q'), fn ($q, $s) => $q->where('title', 'like', '%'.$s.'%'))
            ->latest()->get();

        return DownloadResource::collection($rows);
    }

    /** GET /downloads/{download}/file   sends the PDF as a download */
    public function file(DownloadFile $download)
    {
        abort_unless(Storage::disk('public')->exists($download->file_path), 404);

        return Storage::disk('public')->download($download->file_path, $download->original_name);
    }
}
