<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleSeeder extends Seeder
{
    // Role names double as slugs. Display labels live in the React app (src/config/permissions.js).
    public const ROLES = [
        'super-admin',
        'admin',
        'content-editor',
        'reviewer',
        'event-manager',
        'membership-officer',
        'finance-officer',
        'chapter-admin',
        'member',
    ];

    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (self::ROLES as $name) {
            Role::findOrCreate($name, 'web');
        }
    }
}
