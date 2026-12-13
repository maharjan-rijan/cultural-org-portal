<?php

namespace App\Http\Resources;

use App\Support\Access;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\MembershipApplication */
class ApplicationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = $request->user();
        $inScope = Access::canAccessBranch($user, $this->branch_id);

        return [
            'id'              => $this->id,
            'reference'       => $this->reference,
            'name'            => $this->name,
            'email'           => $this->email,
            'phone'           => $this->phone,
            'date_of_birth'   => $this->date_of_birth?->toDateString(),
            'province'        => $this->province,
            'branch'          => $this->branch ? ['id' => $this->branch->id, 'name' => $this->branch->name] : null,
            'address'         => $this->address,
            'occupation'      => $this->occupation,
            'motivation'      => $this->motivation,
            'status'          => $this->status,
            'submitted_at'    => $this->created_at?->toIso8601String(),
            'decided_at'      => $this->decided_at?->toIso8601String(),
            'decided_by'      => $this->decider?->name,
            'decision_reason' => $this->decision_reason,
            'photo_url'       => $this->avatar_path ? url('storage/' . $this->avatar_path) : null,
            'form_data'       => $this->form_data ?? [],
            'interview_at'    => $this->interview_at?->toIso8601String(),
            'interview_venue' => $this->interview_venue,
            'interview_note'  => $this->interview_note,
            'scheduled_by'    => $this->scheduler?->name,

            // The page shows Interview / Approve / Reject only when these are true. The API checks them again.
            'can_schedule'    => $inScope && $this->isOpen() && $user->can('applications.schedule'),
            'can_approve'     => $inScope && $this->status === 'interview' && $user->can('applications.decide'),
            'can_reject'      => $inScope && $this->isOpen() && $user->can('applications.decide'),
        ];
    }
}
