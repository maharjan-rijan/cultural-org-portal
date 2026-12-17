<?php

namespace App\Notifications;

use App\Models\MembershipApplication;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** To the membership officer(s) of the branch the applicant chose. */
class NewApplicationReceived extends Notification
{
    public function __construct(private MembershipApplication $application) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $a = $this->application;

        return (new MailMessage)
            ->subject('New membership application '.$a->reference)
            ->greeting('Namaste '.$notifiable->name.',')
            ->line("{$a->name} applied to {$a->branch?->name}.")
            ->line('Open Applications in your dashboard to schedule an interview, approve or reject.')
            ->action('Open applications', rtrim((string) config('cms.frontend_url', config('app.url')), '/').'/admin/applications');
    }

    /** @return array<string, mixed> */
    public function toArray(object $notifiable): array
    {
        $a = $this->application;

        return ['title' => 'New membership application '.$a->reference, 'body' => '', 'url' => '/admin/applications'];
    }
}
