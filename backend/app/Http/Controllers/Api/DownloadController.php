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

    /**
     * GET /downloads/{download}/file           sends the file as a download
     * GET /downloads/{download}/file?inline=1  shows it in the browser (the Preview window); only for PDFs
     */
    public function file(Request $request, DownloadFile $download)
    {
        $disk = Storage::disk('public');
        abort_unless($disk->exists($download->file_path), 404);

        if ($request->boolean('inline') && str_ends_with(strtolower($download->file_path), '.pdf')) {
            return response()->file($disk->path($download->file_path), [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'inline; filename="'.addslashes($download->original_name).'"',
                'X-Content-Type-Options' => 'nosniff',
            ]);
        }

        return $disk->download($download->file_path, $download->original_name);
    }
}
