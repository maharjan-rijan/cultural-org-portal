<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AboutSection extends Model
{
    /** The only sections the About us page has. The super admin edits them; nothing is added or removed. */
    public const KEYS = ['header', 'whoWeAre', 'direction', 'structure', 'history', 'values', 'cta'];

    protected $fillable = ['key', 'content', 'updated_by'];

    protected $casts = ['content' => 'array'];
}
