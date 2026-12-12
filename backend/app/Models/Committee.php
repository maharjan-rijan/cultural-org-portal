<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Committee extends Model
{
    public const LEVELS = ['provincial', 'district', 'local'];

    public const POSITIONS = ['chairperson' => 'Chairperson', 'secretary' => 'Secretary'];

    protected $fillable = ['level', 'name', 'province', 'district', 'type', 'phone', 'email', 'term'];

    public function posts(): HasMany
    {
        return $this->hasMany(CommitteePost::class);
    }
}
