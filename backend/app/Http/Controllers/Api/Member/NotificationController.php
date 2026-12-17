<?php

namespace App\Http\Controllers\Api\Member;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;

/** The bell in the dashboard: a person's own notifications only. */
class NotificationController extends Controller
{
    private function format(DatabaseNotification $n): array
    {
        return [
            'id' => $n->id, 'title' => $n->data['title'] ?? 'Notification', 'body' => $n->data['body'] ?? '', 'url' => $n->data['url'] ?? null,
            'read' => $n->read_at !== null, 'created_at' => $n->created_at?->toIso8601String(),
        ];
    }

    /** GET /me/notifications   the latest 20 and the unread count */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'data'   => $user->notifications()->latest()->limit(20)->get()->map(fn ($n) => $this->format($n))->values(),
            'unread' => $user->unreadNotifications()->count(),
        ]);
    }

    /** POST /me/notifications/{id}/read */
    public function read(Request $request, string $id): JsonResponse
    {
        $request->user()->notifications()->whereKey($id)->firstOrFail()->markAsRead();

        return response()->json(['unread' => $request->user()->unreadNotifications()->count()]);
    }

    /** POST /me/notifications/read-all */
    public function readAll(Request $request): JsonResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return response()->json(['unread' => 0]);
    }
}
