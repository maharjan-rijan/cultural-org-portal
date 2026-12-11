<?php

namespace App\Http\Requests\Profile;

use App\Support\Phone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Email is deliberately NOT here: users cannot change it. */
class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['phone' => Phone::normalize((string) $this->input('phone'))]);
    }

    public function rules(): array
    {
        return [
            'name'          => ['required', 'string', 'min:2', 'max:120'],
            'phone'         => ['required', 'regex:/^9[678]\d{8}$/', Rule::unique('users', 'phone')->ignore($this->user()->id)],
            'gender'        => ['nullable', Rule::in(['male', 'female', 'other'])],
            'date_of_birth' => ['nullable', 'date', 'before:today', 'after:1900-01-01'],
            'occupation'    => ['nullable', 'string', 'max:100'],
            'province'      => ['nullable', 'string', 'max:40'],
            'district'      => ['nullable', 'string', 'max:60'],
            'municipality'  => ['nullable', 'string', 'max:80'],
            'ward_no'       => ['nullable', 'integer', 'between:1,35'],
            'address'       => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'phone.regex'  => 'Enter a valid Nepal mobile number (98XXXXXXXX).',
            'phone.unique' => 'This mobile number is already used by another account.',
        ];
    }
}
