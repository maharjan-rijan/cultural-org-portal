<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MemberPosition extends Model
{
    /** Positions that need approval from an admin. General members are handled by branch admins. */
    public const POSITIONS = [
        'organizer'      => 'Organizer',
        'office-manager' => 'Office manager',
        'advisor'        => 'Advisor',
        'executive'      => 'Executive member',
    ];

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['appointed_at' => 'datetime', 'ended_at' => 'datetime'];
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->whereNull('ended_at');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function appointer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'appointed_by');
    }
}
