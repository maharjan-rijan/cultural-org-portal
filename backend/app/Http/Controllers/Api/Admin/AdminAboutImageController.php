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

    /**
     * POST /admin/about/images   multipart: exactly ONE of images[0] (a file from the device) or gallery_paths[0] (a picture already in the gallery).
     * The About us page has a single Community photo, so the new picture replaces the one before it.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'images'          => ['nullable', 'array', 'max:1'],
            'images.*'        => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'gallery_paths'   => ['nullable', 'array', 'max:1'],
            'gallery_paths.*' => ['string'],
            'caption'         => ['nullable', 'string', 'max:200'],
        ]);

        $file = collect((array) $request->file('images', []))->first();
        $path = collect((array) $request->input('gallery_paths', []))->first();
        abort_unless(($file !== null) xor ($path !== null), 422, 'Choose one picture: upload it or pick it from the gallery.');

        if ($path !== null) {
            // Only files that really belong to a gallery album can be picked.
            $known = ContentImage::whereHas('content', fn ($q) => $q->where('type', 'gallery'))->pluck('path')
                ->merge(ContentItem::where('type', 'gallery')->whereNotNull('image_path')->pluck('image_path'))->all();
            abort_unless(in_array($path, $known, true), 422, 'That picture is not in the gallery.');
        }

        $this->clear();   // only one picture is kept
        $image = $file
            ? AboutImage::create(['path' => $file->store('about', 'public'), 'caption' => $request->input('caption'), 'sort' => 1, 'created_by' => $request->user()->id])
            : AboutImage::create(['path' => $path, 'from_gallery' => true, 'sort' => 1, 'created_by' => $request->user()->id]);

        return response()->json(['data' => [self::format($image)]], 201);
    }

    /** Removes every saved About picture. A gallery picture is only taken off this page, its file stays. */
    private function clear(): void
    {
        foreach (AboutImage::all() as $old) {
            if (! $old->from_gallery) {
                Storage::disk('public')->delete($old->path);
            }
            $old->delete();
        }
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
