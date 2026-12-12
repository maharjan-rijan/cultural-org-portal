<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\PermissionRegistrar;

/**
 * Moves an existing database to the charter roles (run  php artisan migrate ; on a fresh database it only adds roles):
 *   chapter-admin                        -> branch-chairperson (same people, same branch)
 *   content-editor, reviewer, event-manager -> removed; those users become plain members
 * Then adds the new roles. (db:seed also does this, see RoleSeeder.)
 */
return new class extends Migration
{
    private const NEW = [
        'chairperson', 'vice-chairperson', 'general-secretary', 'secretary', 'treasurer', 'executive-member',
        'branch-chairperson', 'branch-secretary', 'branch-treasurer',
    ];

    private const REMOVED = ['content-editor', 'reviewer', 'event-manager'];

    public function up(): void
    {
        $tables = config('permission.table_names');
        $roles = $tables['roles'] ?? 'roles';
        $pivot = $tables['model_has_roles'] ?? 'model_has_roles';
        $roleHasPermissions = $tables['role_has_permissions'] ?? 'role_has_permissions';

        if (! Schema::hasTable($roles) || ! Schema::hasColumn($roles, 'guard_name')) {
            return; // Spatie's tables are not there yet; RoleSeeder will create everything
        }

        $id = fn (string $name) => DB::table($roles)->where('name', $name)->where('guard_name', 'web')->value('id');

        // 1. chapter-admin -> branch-chairperson
        if ($old = $id('chapter-admin')) {
            if ($id('branch-chairperson')) {
                DB::table($pivot)->where('role_id', $old)->update(['role_id' => $id('branch-chairperson')]);
                DB::table($roles)->where('id', $old)->delete();
            } else {
                DB::table($roles)->where('id', $old)->update(['name' => 'branch-chairperson']);
            }
        }

        // 2. new roles
        foreach (self::NEW as $name) {
            if (! $id($name)) {
                DB::table($roles)->insert(['name' => $name, 'guard_name' => 'web', 'created_at' => now(), 'updated_at' => now()]);
            }
        }
        if (! $id('member')) {
            DB::table($roles)->insert(['name' => 'member', 'guard_name' => 'web', 'created_at' => now(), 'updated_at' => now()]);
        }
        $member = $id('member');

        // 3. retire the old roles; their users stay members
        foreach (self::REMOVED as $name) {
            if (! $roleId = $id($name)) {
                continue;
            }
            $userIds = DB::table($pivot)->where('role_id', $roleId)->where('model_type', 'App\\Models\\User')->pluck('model_id');
            foreach ($userIds as $userId) {
                DB::table($pivot)->insertOrIgnore(['role_id' => $member, 'model_type' => 'App\\Models\\User', 'model_id' => $userId]);
            }
            DB::table($pivot)->where('role_id', $roleId)->delete();
            if (Schema::hasTable($roleHasPermissions)) {
                DB::table($roleHasPermissions)->where('role_id', $roleId)->delete();
            }
            DB::table($roles)->where('id', $roleId)->delete();
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    public function down(): void
    {
        // Not reversible: the removed roles are gone on purpose.
    }
};
