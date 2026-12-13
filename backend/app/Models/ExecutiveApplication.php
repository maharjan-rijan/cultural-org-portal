<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExecutiveApplication extends Model
{
    /** Proposed positions offered on the form. */
    public const POSITIONS = ['Chairperson', 'Vice-Chairperson', 'General Secretary', 'Secretary', 'Joint Secretary', 'Treasurer', 'Coordinator', 'Executive Member', 'Member'];

    public const LEVELS = ['Central', 'Provincial', 'District', 'Local'];

    // status, interview and decision columns are set by code only
    protected $guarded = ['id', 'status', 'interview_at', 'interview_venue', 'interview_note', 'scheduled_by', 'decided_by', 'decided_at', 'decision_reason'];

    protected function casts(): array
    {
        return ['form_data' => 'array', 'interview_at' => 'datetime', 'decided_at' => 'datetime'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function scheduler(): BelongsTo
    {
        return $this->belongsTo(User::class, 'scheduled_by');
    }

    public function decider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'decided_by');
    }

    /** pending or interview: still waiting for the secretary's decision. */
    public function isOpen(): bool
    {
        return in_array($this->status, ['pending', 'interview'], true);
    }
}
