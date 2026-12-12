<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CommitteePost extends Model
{
    protected $fillable = ['committee_id', 'position', 'user_id', 'name'];

    public function committee(): BelongsTo
    {
        return $this->belongsTo(Committee::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** The linked account's name when there is one, otherwise the typed name. */
    public function displayName(): ?string
    {
        return $this->user?->name ?? $this->name;
    }
}
