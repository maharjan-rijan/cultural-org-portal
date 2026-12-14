<?php

namespace App\Mail;

use App\Support\TwoFactor;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class TwoFactorCodeMail extends Mailable
{
    use Queueable;

    public function __construct(public string $code) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Your sign-in code');
    }

    public function content(): Content
    {
        $minutes = TwoFactor::CODE_MINUTES;

        return new Content(htmlString: "<p>Your sign-in code is:</p><p style=\"font-size:28px;font-weight:700;letter-spacing:6px\">{$this->code}</p><p>It works for {$minutes} minutes. If you did not sign in, change your password.</p>");
    }
}
