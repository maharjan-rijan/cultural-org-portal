<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\ExecutiveApplication */
class ExecutiveApplicationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $viewer = $request->user();
        $u = $this->user;

        return [
            'id'              => $this->id,
            'reference'       => $this->reference,
            'name'            => $u?->name,
            'email'           => $u?->email,
            'phone'           => $u?->phone,
            'member_no'       => $u?->member_no,
            'branch'          => $this->branch ? ['id' => $this->branch->id, 'name' => $this->branch->name] : null,
            'position'        => $this->position,
            'committee_level' => $this->committee_level,
            'department'      => $this->department,
            'status'          => $this->status,
            'submitted_at'    => $this->created_at?->toIso8601String(),
            'photo_url'       => $this->avatar_path ? url('storage/'.$this->avatar_path) : null,
            'form_data'       => $this->form_data ?? [],
            'interview_at'    => $this->interview_at?->toIso8601String(),
            'interview_venue' => $this->interview_venue,
            'interview_note'  => $this->interview_note,
            'scheduled_by'    => $this->scheduler?->name,
            'decided_at'      => $this->decided_at?->toIso8601String(),
            'decided_by'      => $this->decider?->name,
            'decision_reason' => $this->decision_reason,

            // The page shows Interview / Approve / Reject only when these are true. The API checks them again.
            'can_schedule'    => $this->isOpen() && $viewer?->can('executive-applications.schedule'),
            'can_approve'     => $this->status === 'interview' && $viewer?->can('executive-applications.decide'),
            'can_reject'      => $this->isOpen() && $viewer?->can('executive-applications.decide'),
        ];
    }
}
