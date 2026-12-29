<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AboutSection;
use App\Support\Html;
use Illuminate\Http\Request;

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

        // Every text may hold rich text (bold, italic, lists...): only the safe subset is kept, no scripts, links or attributes.
        $clean = $this->clean($data['content']);
        $section = AboutSection::updateOrCreate(['key' => $key], ['content' => $clean, 'updated_by' => $request->user()->id]);

        return ['data' => ['key' => $section->key, 'content' => $section->content, 'updated_at' => $section->updated_at?->toIso8601String()]];
    }

    private function clean(mixed $value): mixed
    {
        if (is_array($value)) {
            return array_map(fn ($v) => $this->clean($v), $value);
        }

        return is_string($value) ? Html::clean(mb_substr($value, 0, 6000)) : (is_scalar($value) ? $value : null);
    }
}
