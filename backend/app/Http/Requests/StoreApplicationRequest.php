<?php

namespace App\Http\Requests;

use App\Models\MembershipApplication;
use App\Models\User;
use App\Support\Phone;
use Illuminate\Foundation\Http\FormRequest;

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
                } elseif (MembershipApplication::where('email', $value)->where('status', 'pending')->exists()) {
                    $fail('An application with this email is already waiting for review.');
                }
            }],
            'phone'         => ['required', 'regex:/^9[678]\d{8}$/'],
            'date_of_birth' => ['required', 'date', 'before:today', 'after:1900-01-01'],
            'province'      => ['required', 'string', 'max:40'],
            'branch_id'     => ['required', 'integer', 'exists:branches,id'],
            'address'       => ['required', 'string', 'max:255'],
            'occupation'    => ['nullable', 'string', 'max:100'],
            'motivation'    => ['nullable', 'string', 'max:1000'],
            'website'       => ['nullable', 'string'], // honeypot: real people leave it empty
        ];
    }

    public function messages(): array
    {
        return ['phone.regex' => 'Enter a valid Nepal mobile number (98XXXXXXXX).', 'branch_id.required' => 'Please choose your branch.'];
    }
}
