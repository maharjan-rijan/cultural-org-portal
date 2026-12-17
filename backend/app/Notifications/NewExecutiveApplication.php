<?php

namespace App\Notifications;

use App\Models\ExecutiveApplication;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** To the secretary of the central committee. */
class NewExecutiveApplication extends Notification
{
    public function __construct(private ExecutiveApplication $application) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $a = $this->application;

        return (new MailMessage)
            ->subject('New executive member application '.$a->reference)
            ->greeting('Namaste '.$notifiable->name.',')
            ->line("{$a->user?->name} applied to be an executive member (proposed position: {$a->position}).")
            ->line('Open Executive applications in your dashboard to set an interview, approve or reject.')
            ->action('Open applications', rtrim((string) config('cms.frontend_url', config('app.url')), '/').'/admin/executive-applications');
    }

    /** @return array<string, mixed> */
    public function toArray(object $notifiable): array
    {
        $a = $this->application;

        return ['title' => 'New executive application '.$a->reference, 'body' => '', 'url' => '/admin/executive-applications'];
    }
}
