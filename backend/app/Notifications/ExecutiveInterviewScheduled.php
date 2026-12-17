<?php

namespace App\Notifications;

use App\Models\ExecutiveApplication;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** To the applicant when the secretary sets (or changes) the interview. */
class ExecutiveInterviewScheduled extends Notification
{
    public function __construct(private ExecutiveApplication $application) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $a = $this->application;
        $when = $a->interview_at->copy()->timezone('Asia/Kathmandu')->format('l, d F Y \a\t g:i A');

        $mail = (new MailMessage)
            ->subject('Interview for your executive member application '.$a->reference)
            ->greeting('Namaste '.$notifiable->name.',')
            ->line('Your interview with the central committee is scheduled.')
            ->line("When: {$when} (Nepal time)")
            ->line('Where: '.$a->interview_venue);

        if ($a->interview_note) {
            $mail->line('Note: '.$a->interview_note);
        }

        return $mail->line('If you cannot attend, please contact the central office.');
    }

    /** @return array<string, mixed> */
    public function toArray(object $notifiable): array
    {
        $a = $this->application;

        return ['title' => 'Interview scheduled for your executive application', 'body' => '', 'url' => '/member/executive-application'];
    }
}
