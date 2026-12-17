<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

/** A short message shown under the bell in the dashboard. url = a dashboard path such as /admin/messages. */
class InApp extends Notification
{
    public function __construct(private string $title, private string $body = '', private ?string $url = null) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /** @return array<string, mixed> */
    public function toArray(object $notifiable): array
    {
        return ['title' => $this->title, 'body' => $this->body, 'url' => $this->url];
    }

    /** Sends to every active user who holds one of the roles. */
    public static function toRoles(array $roles, string $title, string $body = '', ?string $url = null, ?int $branchId = null, ?int $exceptUserId = null): void
    {
        try {
            $users = \App\Models\User::role($roles)->where('status', 'active')
                ->when($branchId !== null, fn ($q) => $q->where('branch_id', $branchId))
                ->when($exceptUserId, fn ($q) => $q->where('id', '!=', $exceptUserId))->get();
            \Illuminate\Support\Facades\Notification::send($users, new static($title, $body, $url));
        } catch (\Throwable $e) {
            report($e); // a notification problem must never break the action itself
        }
    }
}
