<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AboutImage;
use App\Models\ContentImage;
use App\Models\ContentItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/** Pictures on the About us page: upload new ones or pick from the gallery. Same permission as the About text (about.manage). */
class AdminAboutImageController extends Controller
{
    public static function format(AboutImage $i): array
    {
        return ['id' => $i->id, 'url' => url('storage/'.$i->path), 'caption' => $i->caption, 'from_gallery' => $i->from_gallery];
    }

    /** GET /admin/about/images */
    public function index(): JsonResponse
    {
        return response()->json(['data' => AboutImage::orderBy('sort')->orderBy('id')->get()->map(fn ($i) => self::format($i))]);
    }

    /** GET /admin/about/gallery-images   every picture of published gallery albums, to choose from */
    public function gallery(): JsonResponse
    {
        $items = ContentItem::with('images')->where('type', 'gallery')->where('status', 'published')->latest('item_date')->get();
        $out = [];
        foreach ($items as $it) {
            foreach (array_filter([$it->image_path, ...$it->images->pluck('path')->all()]) as $path) {
                $out[] = ['path' => $path, 'url' => url('storage/'.$path), 'album' => $it->title];
            }
        }

        return response()->json(['data' => $out]);
    }

    /** POST /admin/about/images   multipart: images[] (files) and/or gallery_paths[] (pictures already in the gallery) */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'images'          => ['nullable', 'array', 'max:12'],
            'images.*'        => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'gallery_paths'   => ['nullable', 'array', 'max:12'],
            'gallery_paths.*' => ['string'],
            'caption'         => ['nullable', 'string', 'max:200'],
        ]);

        // Only files that really belong to a gallery album can be picked.
        $known = ContentImage::whereHas('content', fn ($q) => $q->where('type', 'gallery'))->pluck('path')
            ->merge(ContentItem::where('type', 'gallery')->whereNotNull('image_path')->pluck('image_path'))->all();

        $sort = (int) AboutImage::max('sort');
        $made = [];
        foreach ((array) $request->file('images', []) as $file) {
            $made[] = AboutImage::create(['path' => $file->store('about', 'public'), 'caption' => $request->input('caption'), 'sort' => ++$sort, 'created_by' => $request->user()->id]);
        }
        foreach ((array) $request->input('gallery_paths', []) as $path) {
            abort_unless(in_array($path, $known, true), 422, 'That picture is not in the gallery.');
            $made[] = AboutImage::create(['path' => $path, 'from_gallery' => true, 'sort' => ++$sort, 'created_by' => $request->user()->id]);
        }

        return response()->json(['data' => collect($made)->map(fn ($i) => self::format($i))], 201);
    }

    /** DELETE /admin/about/images/{image}   a gallery picture is only taken off this page, its file stays */
    public function destroy(AboutImage $image): JsonResponse
    {
        if (! $image->from_gallery) {
            Storage::disk('public')->delete($image->path);
        }
        $image->delete();

        return response()->json(['message' => 'Removed.']);
    }
}
