<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AboutSection;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** About us page. The super admin edits the text of the fixed sections. There is no way to add or remove a section. */
class AdminAboutController extends Controller
{
    /** PUT /admin/about/{key}   { content: {...} }  creates the row the first time a section is saved */
    public function update(Request $request, string $key)
    {
        abort_unless(in_array($key, AboutSection::KEYS, true), 404);

        $data = $request->validate([
            'content' => ['required', 'array'],
        ]);

        // Plain text only: the page shows these as text, never as HTML.
        $clean = $this->plain($data['content']);
        $section = AboutSection::updateOrCreate(['key' => $key], ['content' => $clean, 'updated_by' => $request->user()->id]);

        return ['data' => ['key' => $section->key, 'content' => $section->content, 'updated_at' => $section->updated_at?->toIso8601String()]];
    }

    private function plain(mixed $value): mixed
    {
        if (is_array($value)) {
            return array_map(fn ($v) => $this->plain($v), $value);
        }

        return is_string($value) ? mb_substr(strip_tags($value), 0, 3000) : (is_scalar($value) ? $value : null);
    }
}
