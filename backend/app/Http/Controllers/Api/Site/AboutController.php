<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Models\AboutSection;

class AboutController extends Controller
{
    /** GET /about   the saved sections as { key: content }. A section that was never saved is missing (the site uses its built-in text). */
    public function index(): array
    {
        return ['data' => AboutSection::all()->mapWithKeys(fn ($s) => [$s->key => $s->content])->all()];
    }
}
