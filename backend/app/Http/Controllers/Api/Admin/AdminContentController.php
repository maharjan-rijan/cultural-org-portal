<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ContentResource;
use App\Models\ContentItem;
use App\Support\Access;
use App\Support\Html;
use App\Support\Rbac;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

/**
 * Culture pages, news posts and gallery albums.
 * What each role may do comes from the RBAC matrix (App\Support\Rbac): create, update, delete and publish are
 * separate permissions per module (culture = pages, news, gallery). An editor saves drafts or sends them for review,
 * a publisher approves. Branch roles only see and change what their own branch wrote.
 */
class AdminContentController extends Controller
{
    /** GET /admin/content/{type}?status=&q=&page= */
    public function index(Request $request, string $type)
    {
        $this->checkType($type);
        abort_unless($this->canWorkOn($request, $type), 403);

        $query = Access::scope(ContentItem::query()->where('type', $type), $request->user())
            ->with(['branch', 'author', 'images'])
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->query('q'), fn ($q, $s) => $q->where('title', 'like', '%'.$s.'%'))
            ->latest('item_date')->latest('id');

        return ContentResource::collection($query->paginate(min((int) $request->query('per_page', 20), 100)));
    }

    /** POST /admin/content/{type}   multipart */
    public function store(Request $request, string $type): JsonResponse
    {
        $this->checkType($type);
        $this->allow($request, $type, 'create');
        $user = $request->user();
        $branchId = Access::branchId($user);
        abort_if($branchId === 0, 403, 'Your account is not linked to a branch.');

        $data = $this->validated($request, $type);
        $this->checkStatus($request, $type, $data['status']);
        $item = ContentItem::create([
            ...$data,
            'type'       => $type,
            'slug'       => ContentItem::makeSlug($data['title']),
            'branch_id'  => $branchId,                 // null for the central committee and super admin
            'created_by' => $user->id,
            'image_path' => $request->hasFile('image') ? $request->file('image')->store('content', 'public') : null,
        ]);

        $this->saveImages($request, $item);
        $this->tellPublishers($item, $user->id);

        return (new ContentResource($item->load(['branch', 'author', 'images'])))->response()->setStatusCode(201);
    }

    /** PUT /admin/content/{type}/{item}   multipart is sent as POST with _method=PUT */
    public function update(Request $request, string $type, ContentItem $item): ContentResource
    {
        $this->checkType($type);
        $this->mayTouch($request, $item, $type);
        $this->allow($request, $type, 'update');

        $data = $this->validated($request, $type);
        // Without the publish permission the status of a live item stays as it is; otherwise draft / review only.
        if (! $this->may($request, $type, 'publish')) {
            $data['status'] = $item->status === 'published' ? 'published' : $this->checkStatus($request, $type, $data['status']);
        }
        if ($request->hasFile('image')) {
            $this->forgetImage($item);
            $data['image_path'] = $request->file('image')->store('content', 'public');
        } elseif ($request->boolean('remove_image')) {
            $this->forgetImage($item);
            $data['image_path'] = null;
        }
        $wasReview = $item->status === 'review';
        $item->update($data);
        $this->saveImages($request, $item);
        if (! $wasReview) {
            $this->tellPublishers($item, $request->user()->id);
        }

        return new ContentResource($item->load(['branch', 'author', 'images']));
    }

    /** DELETE /admin/content/{type}/{item} */
    public function destroy(Request $request, string $type, ContentItem $item): JsonResponse
    {
        $this->checkType($type);
        $this->mayTouch($request, $item, $type);
        $this->allow($request, $type, 'delete');

        $this->forgetImage($item);
        foreach ($item->images as $img) {
            Storage::disk('public')->delete($img->path);
        }
        $item->delete();

        return response()->json(['message' => 'Deleted.']);
    }

    /** PATCH /admin/content/{type}/{item}/status   { status }   publish, send back for review, or unpublish */
    public function setStatus(Request $request, string $type, ContentItem $item): ContentResource
    {
        $this->checkType($type);
        $this->mayTouch($request, $item, $type);
        $this->allow($request, $type, 'publish');

        $before = $item->status;
        $item->update($request->validate(['status' => ['required', Rule::in(ContentItem::STATUSES)]]));
        // Tell the writer when their item goes live.
        if ($before !== 'published' && $item->status === 'published' && $item->created_by && $item->created_by !== $request->user()->id) {
            \App\Models\User::find($item->created_by)?->notify(new \App\Notifications\InApp('Your '.$type.' item was published', $item->title, '/admin/content/'.$type));
        }

        return new ContentResource($item->load(['branch', 'author', 'images']));
    }

    /** More pictures: images[] to add, remove_images[] (ids) to delete. Up to 24 pictures per item. */
    private function saveImages(Request $request, ContentItem $item): void
    {
        $request->validate([
            'images'          => ['nullable', 'array', 'max:24'],
            'images.*'        => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'remove_images'   => ['nullable', 'array'],
            'remove_images.*' => ['integer'],
        ]);

        foreach ($item->images()->whereIn('id', (array) $request->input('remove_images', []))->get() as $img) {
            Storage::disk('public')->delete($img->path);
            $img->delete();
        }

        $sort = (int) $item->images()->max('sort');
        foreach ((array) $request->file('images', []) as $file) {
            abort_if($item->images()->count() >= 24, 422, 'An item can have at most 24 extra pictures.');
            $item->images()->create(['path' => $file->store('content', 'public'), 'sort' => ++$sort]);
        }
    }

    /** An item sent for review: tell the publishers (chairperson, vice-chairperson, admin). */
    private function tellPublishers(ContentItem $item, int $writerId): void
    {
        if ($item->status !== 'review') {
            return;
        }
        \App\Notifications\InApp::toRoles(['admin', 'chairperson', 'vice-chairperson'], 'Waiting for review: '.$item->title, ucfirst($item->type).' item sent for review.', '/admin/content/'.$item->type, null, $writerId);
    }

    private function module(string $type): string
    {
        return Rbac::CONTENT_MODULE[$type];
    }

    private function may(Request $request, string $type, string $action): bool
    {
        return Gate::forUser($request->user())->allows($this->module($type).'.'.$action);
    }

    private function allow(Request $request, string $type, string $action): void
    {
        abort_unless($this->may($request, $type, $action), 403, "Your role cannot {$action} {$type} content.");
    }

    /** Anyone who can create, update, delete or publish this kind of content may open its list. */
    private function canWorkOn(Request $request, string $type): bool
    {
        foreach (['create', 'update', 'delete', 'publish'] as $a) {
            if ($this->may($request, $type, $a)) {
                return true;
            }
        }

        return false;
    }

    /** Only a publisher may set "published". Returns the status when it is allowed. */
    private function checkStatus(Request $request, string $type, string $status): string
    {
        if ($status === 'published' && ! $this->may($request, $type, 'publish')) {
            abort(response()->json(['message' => 'Only a publisher can publish. Save it as draft or send it for review.', 'errors' => ['status' => ['Only a publisher can publish.']]], 422));
        }

        return $status;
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

        // News, notices and events cannot be dated in the past (an old post may keep the date it already has).
        if ($type === 'news' && ! empty($data['date'])) {
            $kept = $request->route('item')?->item_date?->toDateString();
            if ($data['date'] !== $kept && \Illuminate\Support\Carbon::parse($data['date'])->toDateString() < now()->toDateString()) {
                throw \Illuminate\Validation\ValidationException::withMessages(['date' => 'The date cannot be in the past. Choose today or a later date.']);
            }
        }

        // Rich text: keep only the safe subset.
        foreach (['summary', 'body'] as $k) {
            if (array_key_exists($k, $data)) {
                $data[$k] = Html::clean($data[$k]);
            }
        }
        $data['item_date'] = $data['date'] ?? null;
        unset($data['date'], $data['image']);

        return $data;
    }
}
