<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DownloadResource;
use App\Models\DownloadFile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

/** PDF forms for the public Downloads page. Secretary of the central committee (and super admin): downloads.manage. */
class AdminDownloadController extends Controller
{
    /** GET /admin/downloads */
    public function index()
    {
        return DownloadResource::collection(DownloadFile::with('uploader')->latest()->get());
    }

    /** POST /admin/downloads   multipart: title, category, file (PDF, up to 10 MB) */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title'    => ['required', 'string', 'max:200'],
            'category' => ['required', Rule::in(DownloadFile::CATEGORIES)],
            'file'     => ['required', 'file', 'mimes:pdf', 'mimetypes:application/pdf', 'max:10240'],
        ]);
        $file = $request->file('file');

        $row = DownloadFile::create([
            'title' => $data['title'], 'category' => $data['category'],
            'file_path' => $file->store('downloads', 'public'),
            'original_name' => preg_replace('/[^\w.\- ]+/u', '_', $file->getClientOriginalName()) ?: 'form.pdf',
            'size' => $file->getSize(), 'uploaded_by' => $request->user()->id,
        ]);

        return (new DownloadResource($row->load('uploader')))->response()->setStatusCode(201);
    }

    /** DELETE /admin/downloads/{download} */
    public function destroy(DownloadFile $download): JsonResponse
    {
        Storage::disk('public')->delete($download->file_path);
        $download->delete();

        return response()->json(['message' => 'Deleted.']);
    }
}
