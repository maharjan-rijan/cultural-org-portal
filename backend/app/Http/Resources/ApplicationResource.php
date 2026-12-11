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
            // The page shows Approve / Reject buttons only when this is true. The API checks it again.
            'can_decide'      => $this->isPending()
                && $user->can('applications.decide')
                && Access::canAccessBranch($user, $this->branch_id),
        ];
    }
}
