<?php

namespace App\Notifications;

use App\Models\ExecutiveApplication;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** To the applicant when the secretary approves or rejects. */
class ExecutiveApplicationDecided extends Notification
{
    public function __construct(private ExecutiveApplication $application) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $a = $this->application;
        $mail = (new MailMessage)->subject('Your executive member application '.$a->reference)->greeting('Namaste '.$notifiable->name.',');

        if ($a->status === 'approved') {
            return $mail->line('Your application was approved. You are now an executive member. Welcome to the committee!');
        }

        return $mail
            ->line('We are sorry, your executive member application was not approved.')
            ->line('Reason: '.($a->decision_reason ?: 'not given'))
            ->line('You are welcome to apply again later.');
    }
}
