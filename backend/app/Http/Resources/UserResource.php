<?php

namespace App\Http\Resources;

use App\Support\Permissions;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\User */
class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $roles = $this->getRoleNames()->all(); // role names are the slugs, e.g. 'general-secretary'

        return [
            'id'                 => $this->id,
            'name'               => $this->name,
            'email'              => $this->email,
            'phone'              => $this->phone,
            'photo_url'          => ($p = $this->savedPhotoPath()) ? url('storage/'.$p) : null, // profile photo, else the application photo
            'avatar_url'         => $this->avatar_path ? url('storage/'.$this->avatar_path) : null,
            'gender'             => $this->gender,
            'date_of_birth'      => $this->date_of_birth?->toDateString(),
            'occupation'         => $this->occupation,
            'preferred_language' => $this->preferred_language,
            'address'            => [
                'province'     => $this->province,
                'district'     => $this->district,
                'municipality' => $this->municipality,
                'ward_no'      => $this->ward_no,
                'address'      => $this->address,
            ],
            'member_no'          => $this->member_no,
            // Answers from the approved membership application that the executive form fills in and locks.
            'form_profile'       => $this->member_no
                ? collect(\App\Models\MembershipApplication::where('email', $this->email)->where('status', 'approved')->latest('id')->first()?->form_data ?? [])
                    ->only(['name_np', 'parent', 'nationality', 'id_no'])->all()
                : [],
            'branch_id'          => $this->branch_id,
            'branch'             => $this->branch ? ['id' => $this->branch->id, 'name' => $this->branch->name] : null,
            'status'             => $this->status,
            'member_since'       => $this->member_since?->toDateString(),
            'membership_expires_at' => $this->membership_expires_at?->toDateString(),
            'membership'         => $this->membership_expires_at === null ? null : ($this->membershipIsValid() ? 'valid' : 'expired'),
            // Latest application made with this e-mail: pending | approved | rejected | null (used by the "fill the form" pop-up)
            'application_status' => $this->member_no ? null : \App\Models\MembershipApplication::where('email', $this->email)->latest('id')->value('status'),
            // One current position only (the newest). The ID card prints exactly this.
            'positions'          => collect([\App\Models\MemberPosition::currentFor($this->id)])->filter()
                ->map(fn ($m) => ['position' => $m->position, 'label' => \App\Models\MemberPosition::POSITIONS[$m->position] ?? $m->position])->values(),
            'roles'              => $roles,                          // the React app reads this
            'permissions'        => Permissions::forRoles($roles),
            'email_verified'     => $this->hasVerifiedEmail(),
            'last_login_at'      => $this->last_login_at?->toIso8601String(),
        ];
    }
}
