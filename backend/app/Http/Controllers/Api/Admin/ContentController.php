<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ContentResource;
use App\Models\ContentItem;
use App\Support\Access;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

/**
 * Culture pages, news posts and gallery albums.
 * Who: super admin and the central secretary (everything), a branch secretary (only what their own branch wrote).
 */
class ContentController extends Controller
{
    /** GET /admin/content/{type}?status=&q=&page= */
    public function index(Request $request, string $type)
    {
        $this->checkType($type);

        $query = Access::scope(ContentItem::query()->where('type', $type), $request->user())
            ->with(['branch', 'author'])
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->query('q'), fn ($q, $s) => $q->where('title', 'like', '%'.$s.'%'))
            ->latest('item_date')->latest('id');

        return ContentResource::collection($query->paginate(min((int) $request->query('per_page', 20), 100)));
    }

    /** POST /admin/content/{type}   multipart */
    public function store(Request $request, string $type): JsonResponse
    {
        $this->checkType($type);
        $user = $request->user();
        $branchId = Access::branchId($user);
        abort_if($branchId === 0, 403, 'Your account is not linked to a branch.');

        $data = $this->validated($request, $type);
        $item = ContentItem::create([
            ...$data,
            'type'       => $type,
            'slug'       => ContentItem::makeSlug($data['title']),
            'branch_id'  => $branchId,                 // null for the central committee and super admin
            'created_by' => $user->id,
            'image_path' => $request->hasFile('image') ? $request->file('image')->store('content', 'public') : null,
        ]);

        return (new ContentResource($item->load(['branch', 'author'])))->response()->setStatusCode(201);
    }

    /** PUT /admin/content/{type}/{item}   multipart is sent as POST with _method=PUT */
    public function update(Request $request, string $type, ContentItem $item): ContentResource
    {
        $this->checkType($type);
        $this->mayTouch($request, $item, $type);

        $data = $this->validated($request, $type);
        if ($request->hasFile('image')) {
            $this->forgetImage($item);
            $data['image_path'] = $request->file('image')->store('content', 'public');
        } elseif ($request->boolean('remove_image')) {
            $this->forgetImage($item);
            $data['image_path'] = null;
        }
        $item->update($data);

        return new ContentResource($item->load(['branch', 'author']));
    }

    /** DELETE /admin/content/{type}/{item} */
    public function destroy(Request $request, string $type, ContentItem $item): JsonResponse
    {
        $this->checkType($type);
        $this->mayTouch($request, $item, $type);

        $this->forgetImage($item);
        $item->delete();

        return response()->json(['message' => 'Deleted.']);
    }

    private function checkType(string $type): void
    {
        abort_unless(in_array($type, ContentItem::TYPES, true), 404);
    }

    private function mayTouch(Request $request, ContentItem $item, string $type): void
    {
        abort_unless($item->type === $type, 404);
        abort_unless(Access::canAccessBranch($request->user(), $item->branch_id), 403, 'You can only change content written by your own branch.');
    }

    private function forgetImage(ContentItem $item): void
    {
        if ($item->image_path) {
            Storage::disk('public')->delete($item->image_path);
        }
    }

    /** @return array<string, mixed> */
    private function validated(Request $request, string $type): array
    {
        $data = $request->validate([
            'title'    => ['required', 'string', 'max:200'],
            'category' => ['nullable', 'string', 'max:60'],
            'date'     => [$type === 'culture' ? 'nullable' : 'required', 'date'],
            'summary'  => ['nullable', 'string', 'max:2000'],
            'body'     => ['nullable', 'string', 'max:50000'],
            'status'   => ['required', Rule::in(ContentItem::STATUSES)],
            'image'    => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        $data['item_date'] = $data['date'] ?? null;
        unset($data['date'], $data['image']);

        return $data;
    }
}
