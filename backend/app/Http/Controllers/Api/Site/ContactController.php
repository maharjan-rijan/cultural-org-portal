<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ContactController extends Controller
{
    /** POST /contact   { name, email, phone?, subject, message, website? }   website is the honeypot */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'    => ['required', 'string', 'min:2', 'max:120'],
            'email'   => ['required', 'email', 'max:190'],
            'phone'   => ['nullable', 'string', 'max:20'],
            'subject' => ['required', Rule::in(ContactMessage::SUBJECTS)],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
            'website' => ['nullable', 'string'],
        ]);

        // A robot filled the hidden field: pretend it worked, keep nothing.
        if (! empty($data['website'])) {
            return response()->json(['message' => 'Thank you.'], 201);
        }
        unset($data['website']);
        ContactMessage::create($data);

        return response()->json(['message' => 'Thank you. Your message has been sent.'], 201);
    }
}
