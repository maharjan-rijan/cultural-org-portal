<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DownloadFile extends Model
{
    public const CATEGORIES = ['Forms', 'Constitution and policy', 'Reports', 'Notices', 'Publications'];

    protected $fillable = ['title', 'category', 'file_path', 'original_name', 'size', 'uploaded_by'];

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
