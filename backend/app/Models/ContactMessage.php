<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    public const SUBJECTS = ['general', 'membership', 'events', 'media', 'feedback'];

    protected $fillable = ['name', 'email', 'phone', 'subject', 'message', 'read_at', 'read_by'];

    protected $casts = ['read_at' => 'datetime'];
}
