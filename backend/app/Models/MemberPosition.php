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

    /**
     * A member holds ONE current position. Giving a new one ends the old one (kept in history), so the ID card,
     * the member lists and the directories only ever show the newest position.
     */
    public static function assign(int $userId, string $position, ?int $branchId, ?int $appointedBy): self
    {
        static::active()->where('user_id', $userId)->update(['ended_at' => now()]);

        return static::create([
            'user_id' => $userId, 'position' => $position, 'branch_id' => $branchId,
            'appointed_by' => $appointedBy, 'appointed_at' => now(),
        ]);
    }

    /** The one current position of a user (or null). */
    public static function currentFor(int $userId): ?self
    {
        return static::active()->where('user_id', $userId)->latest('appointed_at')->latest('id')->first();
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
