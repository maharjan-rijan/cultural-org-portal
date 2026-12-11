<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Branch */
class BranchResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'name'           => $this->name,
            'province'       => $this->province,
            'district'       => $this->district,
            'address'        => $this->address,
            'contact_person' => $this->contact_person,
            'phone'          => $this->phone,
            'email'          => $this->email,
        ];
    }
}
