<?php

namespace App\Http\Resources;

use App\Support\Permissions;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

/** @mixin \App\Models\User */
class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $roles = $this->getRoleNames()->all(); // role names are the slugs, e.g. 'content-editor'

        return [
            'id'                 => $this->id,
            'name'               => $this->name,
            'email'              => $this->email,
            'phone'              => $this->phone,
            'avatar_url'         => $this->avatar_path ? Storage::url($this->avatar_path) : null,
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
            'branch_id'          => $this->branch_id,
            'branch'             => $this->branch ? ['id' => $this->branch->id, 'name' => $this->branch->name] : null,
            'status'             => $this->status,
            'roles'              => $roles,                          // the React app reads this
            'permissions'        => Permissions::forRoles($roles),
            'email_verified'     => $this->hasVerifiedEmail(),
            'last_login_at'      => $this->last_login_at?->toIso8601String(),
        ];
    }
}
