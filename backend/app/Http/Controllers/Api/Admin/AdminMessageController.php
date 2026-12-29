<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Support\Access;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Inbox of the public contact form. Central committee, admin and super admin only (branch roles never see it). */
class AdminMessageController extends Controller
{
    private function central(Request $request): void
    {
        abort_unless(Access::branchId($request->user()) === null, 403, 'Messages are handled by the central committee.');
    }

    private function format(ContactMessage $m): array
    {
        return [
            'id' => $m->id, 'name' => $m->name, 'email' => $m->email, 'phone' => $m->phone, 'subject' => $m->subject,
            'message' => $m->message, 'read' => $m->read_at !== null, 'received_at' => $m->created_at?->toIso8601String(),
            'received_label' => $m->created_at?->format('d M Y, H:i'),
        ];
    }

    /** GET /admin/messages?status=unread|read */
    public function index(Request $request): JsonResponse
    {
        $this->central($request);
        $q = ContactMessage::query()
            ->when($request->query('status') === 'unread', fn ($w) => $w->whereNull('read_at'))
            ->when($request->query('status') === 'read', fn ($w) => $w->whereNotNull('read_at'))
            ->latest();
        $page = $q->paginate(15);

        return response()->json([
            'data' => $page->getCollection()->map(fn ($m) => $this->format($m))->values(),
            'meta' => ['current_page' => $page->currentPage(), 'last_page' => $page->lastPage(), 'total' => $page->total(), 'per_page' => $page->perPage(),
                       'from' => $page->firstItem(), 'to' => $page->lastItem(), 'unread' => ContactMessage::whereNull('read_at')->count()],
        ]);
    }

    /** PATCH /admin/messages/{message}  { read: bool } */
    public function mark(Request $request, ContactMessage $message): JsonResponse
    {
        $this->central($request);
        $read = $request->validate(['read' => ['required', 'boolean']])['read'];
        $message->forceFill(['read_at' => $read ? now() : null, 'read_by' => $read ? $request->user()->id : null])->save();

        return response()->json(['data' => $this->format($message)]);
    }

    /** DELETE /admin/messages/{message} */
    public function destroy(Request $request, ContactMessage $message): JsonResponse
    {
        $this->central($request);
        $message->delete();

        return response()->json(['message' => 'Deleted.']);
    }
}
