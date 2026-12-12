<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MembershipApplication extends Model
{
    protected $guarded = ['id', 'status', 'decided_by', 'decided_at', 'decision_reason', 'user_id', 'interview_at', 'interview_venue', 'interview_note', 'scheduled_by']; // decisions are set by code only

    protected function casts(): array
    {
        return ['date_of_birth' => 'date', 'decided_at' => 'datetime', 'interview_at' => 'datetime', 'form_data' => 'array'];
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function decider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'decided_by');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function scheduler(): BelongsTo
    {
        return $this->belongsTo(User::class, 'scheduled_by');
    }

    /** The applicant's answers as profile columns of the users table (used when the application is approved). */
    public function profileFields(): array
    {
        $f = $this->form_data ?? [];
        $ward = (int) ($f['ward'] ?? 0);
        $gender = $f['gender'] ?? null;

        return array_filter([
            'phone'         => $this->phone,
            'date_of_birth' => $this->date_of_birth,
            'gender'        => in_array($gender, ['male', 'female', 'other'], true) ? $gender : null,
            'occupation'    => $f['profession'] ?? $f['occupation'] ?? $this->occupation,
            'province'      => $this->province,
            'district'      => $f['district'] ?? null,
            'municipality'  => $f['municipality'] ?? null,
            'ward_no'       => ($ward >= 1 && $ward <= 35) ? $ward : null,
            'address'       => $f['tole'] ?? $this->address,                    // street / tole
        ], fn($v) => $v !== null && $v !== '');
    }

    /** New or interview-scheduled: still waiting for a final decision. */
    public function isOpen(): bool
    {
        return in_array($this->status, ['pending', 'interview'], true);
    }

    public function isPending(): bool
    {
        return $this->status === 'pending';
    }
}
