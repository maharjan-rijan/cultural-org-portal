<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Http\Resources\ContentResource;
use App\Models\ContentItem;
use Illuminate\Http\Request;

/** Public side: only published items. */
class ContentController extends Controller
{
    /** GET /content/{type}?category=&q=&per_page= */
    public function index(Request $request, string $type)
    {
        abort_unless(in_array($type, ContentItem::TYPES, true), 404);

        $query = ContentItem::query()->with('images')->where('type', $type)->where('status', 'published')
            ->when($request->query('category'), fn ($q, $c) => $q->where('category', $c))
            ->when($request->query('q'), fn ($q, $s) => $q->where(fn ($w) => $w->where('title', 'like', '%'.$s.'%')->orWhere('summary', 'like', '%'.$s.'%')))
            ->latest('item_date')->latest('id');

        return ContentResource::collection($query->paginate(min((int) $request->query('per_page', 12), 48)));
    }

    /** GET /content/{type}/{slug} */
    public function show(string $type, string $slug): ContentResource
    {
        abort_unless(in_array($type, ContentItem::TYPES, true), 404);

        return new ContentResource(ContentItem::with('images')->where('type', $type)->where('status', 'published')->where('slug', $slug)->firstOrFail());
    }
}
