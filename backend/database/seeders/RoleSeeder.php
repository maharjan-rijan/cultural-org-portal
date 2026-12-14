<?php

namespace Database\Seeders;

use App\Support\Permissions;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/**
 * Roles of the organization charter. The RBAC matrix rows (content editor, publisher, event manager, finance officer,
 * branch admin...) are NOT roles: they are profiles that charter roles hold (App\Support\Rbac::ASSIGN), so nothing
 * extra is seeded for them.
 *
 * Roles of the organization charter (see App\Support\Permissions for who may do what).
 * Role names double as slugs; display labels live in the React app (src/config/permissions.js).
 */
class RoleSeeder extends Seeder
{
    public const ROLES = Permissions::ROLES;

    /** Roles of the old setup. They are removed so nobody keeps an outdated role. */
    public const RETIRED = ['content-editor', 'reviewer', 'event-manager', 'chapter-admin'];

    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (self::ROLES as $name) {
            Role::findOrCreate($name, 'web');
        }

        Role::whereIn('name', self::RETIRED)->where('guard_name', 'web')->get()->each->delete();
    }
}
