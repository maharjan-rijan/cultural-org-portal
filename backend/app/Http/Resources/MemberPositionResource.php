<?php

namespace App\Http\Resources;

use App\Models\MemberPosition;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\MemberPosition */
class MemberPositionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'position'       => $this->position,
            'position_label' => MemberPosition::POSITIONS[$this->position] ?? $this->position,
            'member'         => $this->user ? ['id' => $this->user->id, 'name' => $this->user->name, 'member_no' => $this->user->member_no] : null,
            'branch'         => $this->branch ? ['id' => $this->branch->id, 'name' => $this->branch->name] : null,
            'appointed_by'   => $this->appointer?->name,
            'appointed_at'   => $this->appointed_at?->toIso8601String(),
            'can_end'        => $request->user()->can('positions.manage') && $this->ended_at === null,
        ];
    }
}
