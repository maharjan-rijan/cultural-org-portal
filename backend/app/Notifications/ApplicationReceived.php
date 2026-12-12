<?php

namespace App\Notifications;

use App\Models\MembershipApplication;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Confirmation to the applicant (an e-mail address; there is no account yet). */
class ApplicationReceived extends Notification
{
    public function __construct(private MembershipApplication $application) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $a = $this->application;

        return (new MailMessage)
            ->subject('We received your membership application '.$a->reference)
            ->greeting('Namaste '.$a->name.',')
            ->line("Your application to {$a->branch?->name} was received. Reference: {$a->reference}.")
            ->line('The membership officer of the branch will contact you about an interview.');
    }
}
