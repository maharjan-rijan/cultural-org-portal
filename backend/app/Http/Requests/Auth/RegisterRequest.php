<?php

namespace App\Http\Requests\Auth;

use App\Support\Phone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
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
            'name'     => ['required', 'string', 'min:2', 'max:120'],
            'email'    => ['required', 'email:rfc', 'max:190', 'unique:users,email'],
            'phone'    => ['required', 'regex:/^9[678]\d{8}$/', 'unique:users,phone'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
        ];
    }

    public function messages(): array
    {
        return [
            'phone.regex'  => 'Enter a valid Nepal mobile number (98XXXXXXXX).',
            'phone.unique' => 'This mobile number is already registered.',
            'email.unique' => 'This email is already registered.',
        ];
    }
}
