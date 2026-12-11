<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Branch extends Model
{
    protected $fillable = ['name', 'province', 'district', 'address', 'contact_person', 'phone', 'email'];

    public function members(): HasMany
    {
        return $this->hasMany(User::class);
    }
}
