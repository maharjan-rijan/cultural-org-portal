<?php

namespace App\Http\Requests\Profile;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAvatarRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'avatar' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048', 'dimensions:min_width=100,min_height=100,max_width=8000,max_height=8000'],
        ];
    }

    public function messages(): array
    {
        return [
            'avatar.max'        => 'The photo must be smaller than 2 MB.',
            'avatar.mimes'      => 'Choose a JPG, PNG or WebP image.',
            'avatar.dimensions' => 'The photo must be at least 100 x 100 pixels.',
        ];
    }
}
