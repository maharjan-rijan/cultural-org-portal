<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable implements MustVerifyEmail
{
    use HasApiTokens, HasFactory, HasRoles, Notifiable, SoftDeletes; // HasRoles = spatie/laravel-permission

    // Fields a user may change about themselves or that registration fills in.
    // status, member_no, branch_id and last_login_* are NOT here: only the server or an admin sets them.
    protected $fillable = [
        'name', 'email', 'phone', 'password',
        'avatar_path', 'gender', 'date_of_birth', 'occupation', 'preferred_language',
        'province', 'district', 'municipality', 'ward_no', 'address',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'phone_verified_at' => 'datetime',
            'last_login_at'     => 'datetime',
            'date_of_birth'     => 'date',
            'member_since'      => 'date',
            'membership_expires_at' => 'date',
            'ward_no'           => 'integer',
            'password'          => 'hashed',
        ];
    }

    // roles(), hasRole(), hasAnyRole(), assignRole(), syncRoles() and getRoleNames() come from the HasRoles trait.

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function positions(): HasMany
    {
        return $this->hasMany(MemberPosition::class);
    }

    /** Membership is valid while today is on or before the expiry date. */
    public function membershipIsValid(): bool
    {
        return $this->membership_expires_at !== null && $this->membership_expires_at->copy()->endOfDay()->isFuture();
    }

    /** Give this account a membership ID and a one-year validity (staff accounts get a card too). Does nothing if it already has them. */
    public function issueMembership(): void
    {
        $this->forceFill([
            'member_no'             => $this->member_no ?? 'GM-'.str_pad((string) $this->id, 4, '0', STR_PAD_LEFT),
            'member_since'          => $this->member_since ?? today(),
            'membership_expires_at' => $this->membership_expires_at ?? today()->addYear(),
        ])->save();
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }
}
