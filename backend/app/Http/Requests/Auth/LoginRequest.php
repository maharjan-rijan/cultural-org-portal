<?php

namespace App\Http\Requests\Auth;

use App\Support\Phone;
use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $id = trim((string) $this->input('identifier'));
        $this->merge(['identifier' => str_contains($id, '@') ? mb_strtolower($id) : Phone::normalize($id)]);
    }

    public function rules(): array
    {
        return [
            'identifier' => ['required', 'string', 'max:190'],
            'password'   => ['required', 'string'],
        ];
    }
}
