<?php

namespace App\Notifications;

use App\Models\MembershipApplication;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Sent to the applicant (an e-mail address, not necessarily a user yet) when a branch decides. */
class ApplicationDecided extends Notification
{
    public function __construct(private MembershipApplication $application) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $app = $this->application;
        $branch = $app->branch?->name ?? 'your branch';
        $mail = (new MailMessage)->subject('Your membership application '.$app->reference)->greeting('Namaste '.$app->name.',');

        if ($app->status === 'approved') {
            return $mail
                ->line("Your membership application to {$branch} was approved. Welcome!")
                ->line('We are sending a second e-mail with a link to set your password.');
        }

        return $mail
            ->line("We are sorry, your membership application to {$branch} was not approved.")
            ->line('Reason: '.($app->decision_reason ?: 'not given'))
            ->line('You are welcome to apply again or contact the branch office.');
    }
}
