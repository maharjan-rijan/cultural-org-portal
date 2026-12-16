<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AboutImage extends Model
{
    protected $fillable = ['path', 'caption', 'from_gallery', 'sort', 'created_by'];

    protected $casts = ['from_gallery' => 'boolean'];
}
