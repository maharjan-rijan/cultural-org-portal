<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class ContentItem extends Model
{
    public const TYPES = ['culture', 'news', 'gallery'];
    public const STATUSES = ['draft', 'review', 'published'];

    protected $fillable = ['type', 'title', 'slug', 'category', 'item_date', 'summary', 'body', 'image_path', 'status', 'branch_id', 'created_by'];

    protected $casts = ['item_date' => 'date'];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    /** Extra pictures (the cover is image_path). */
    public function images(): HasMany
    {
        return $this->hasMany(ContentImage::class)->orderBy('sort')->orderBy('id');
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** A readable, unique address part. Titles in Nepali have no Latin letters, so they get a random one. */
    public static function makeSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'item';
        $slug = $base;
        while (static::where('slug', $slug)->exists()) {
            $slug = $base.'-'.Str::lower(Str::random(5));
        }

        return $slug;
    }
}
