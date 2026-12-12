<?php

namespace App\Notifications;

use App\Models\MembershipApplication;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** To the applicant when the membership officer sets (or changes) the interview. */
class InterviewScheduled extends Notification
{
    public function __construct(private MembershipApplication $application) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $a = $this->application;
        $when = $a->interview_at->copy()->timezone('Asia/Kathmandu')->format('l, d F Y \a\t g:i A');

        $mail = (new MailMessage)
            ->subject('Interview for your membership application '.$a->reference)
            ->greeting('Namaste '.$a->name.',')
            ->line("Your interview with {$a->branch?->name} is scheduled.")
            ->line("When: {$when} (Nepal time)")
            ->line('Where: '.$a->interview_venue);

        if ($a->interview_note) {
            $mail->line('Note: '.$a->interview_note);
        }

        return $mail->line('Please bring your citizenship or ID card. If you cannot attend, contact the branch office.');
    }
}
