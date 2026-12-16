<?php

namespace App\Http\Resources;

use App\Models\MemberPosition;
use App\Support\Access;
use App\Support\Permissions;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\User */
class MemberResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $viewer = $request->user();
        $isPlainMember = ! $this->hasAnyRole(Permissions::STAFF_ROLES);

        return [
            'id'          => $this->id,
            'member_no'   => $this->member_no,
            'name'        => $this->name,
            'email'       => $this->email,
            'phone'       => $this->phone,
            'avatar_url'  => $this->avatar_path ? url('storage/'.$this->avatar_path) : null,
            'status'      => $this->status,
            'gender'      => $this->gender,
            'occupation'  => $this->occupation,
            'province'    => $this->province,
            'district'    => $this->district,
            'address'     => $this->address,
            'branch'      => $this->branch ? ['id' => $this->branch->id, 'name' => $this->branch->name] : null,
            'joined_at'   => ($this->member_since ?? $this->created_at)?->toDateString(),
            'expires_at'  => $this->membership_expires_at?->toDateString(),
            'membership'  => $this->membership_expires_at === null ? null : ($this->membershipIsValid() ? 'valid' : 'expired'),
            'roles'       => collect($this->getRoleNames())->intersect(Permissions::STAFF_ROLES)
                ->map(fn ($r) => ['name' => $r, 'label' => Permissions::LABELS[$r] ?? $r])->values(),
            'positions'   => $this->positions
                ->whereNull('ended_at')
                ->sortByDesc(fn ($p) => [$p->appointed_at?->timestamp ?? 0, $p->id])
                ->take(1)   // one current position: the newest
                ->map(fn ($p) => ['id' => $p->id, 'position' => $p->position, 'label' => MemberPosition::POSITIONS[$p->position] ?? $p->position])
                ->values(),
            // Suspend / reactivate: only plain members, only in your own scope, never yourself.
            'can_manage'  => $viewer->can('members.manage')
                && $isPlainMember
                && $viewer->id !== $this->id
                && Access::canAccessBranch($viewer, $this->branch_id),
            'can_renew'   => $viewer->can('members.manage') && Access::canAccessBranch($viewer, $this->branch_id),
        ];
    }
}
