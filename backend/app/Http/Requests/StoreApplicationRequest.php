<?php

namespace App\Http\Requests;

use App\Models\MembershipApplication;
use App\Models\User;
use App\Support\Phone;
use Illuminate\Foundation\Http\FormRequest;

/** The public General member application (multipart: fields + passport photo). */
class StoreApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name'  => trim((string) $this->input('name')),
            'email' => mb_strtolower(trim((string) $this->input('email'))),
            'phone' => Phone::normalize((string) $this->input('phone')),
        ]);
    }

    public function rules(): array
    {
        return [
            'name'          => ['required', 'string', 'min:2', 'max:120'],
            'email'         => ['required', 'email:rfc', 'max:190', function ($attribute, $value, $fail) {
                if (User::where('email', $value)->whereNotNull('member_no')->exists()) {
                    $fail('This email already belongs to a member. Please sign in.');
                } elseif (MembershipApplication::where('email', $value)->whereIn('status', ['pending', 'interview'])->exists()) {
                    $fail('An application with this email is already being reviewed.');
                }
            }],
            'phone'         => ['required', 'regex:/^9[678]\d{8}$/'],
            'date_of_birth' => ['required', 'date', 'before_or_equal:'.now()->subYears(18)->toDateString(), 'after:1900-01-01'],   // 18 or older
            'province'      => ['required', 'string', 'max:40'],
            'branch_id'     => ['required', 'integer', 'exists:branches,id'],   // the branch whose membership officer reviews it
            'address'       => ['required', 'string', 'max:255'],
            'occupation'    => ['nullable', 'string', 'max:100'],
            'motivation'    => ['nullable', 'string', 'max:1000'],
            'photo'         => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'form'          => ['nullable', 'array', 'max:60'],                 // all other answers: form[parent]=...
            'form.*'        => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'date_of_birth.before_or_equal' => 'You must be at least 18 years old to apply.',
            'phone.regex'       => 'Enter a valid Nepal mobile number (98XXXXXXXX).',
            'branch_id.required' => 'Please choose your branch.',
            'photo.required'    => 'Please upload your photo.',
            'photo.max'         => 'The photo must be smaller than 5 MB.',
        ];
    }
}
