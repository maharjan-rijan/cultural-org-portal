<?php

namespace App\Http\Resources;

use App\Models\MemberPosition;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\PositionRequest */
class PositionRequestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'              => $this->id,
            'position'        => $this->position,
            'position_label'  => MemberPosition::POSITIONS[$this->position] ?? $this->position,
            'nominee'         => $this->user ? ['id' => $this->user->id, 'name' => $this->user->name, 'member_no' => $this->user->member_no, 'email' => $this->user->email] : null,
            'branch'          => $this->branch ? ['id' => $this->branch->id, 'name' => $this->branch->name] : null,
            'requested_by'    => $this->requester?->name,
            'note'            => $this->note,
            'status'          => $this->status,
            'submitted_at'    => $this->created_at?->toIso8601String(),
            'decided_at'      => $this->decided_at?->toIso8601String(),
            'decision_reason' => $this->decision_reason,
            'can_decide'      => $this->isPending() && $request->user()->can('positions.manage'),
        ];
    }
}
