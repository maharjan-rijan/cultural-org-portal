<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The one role-related migration. It replaces your own "create roles / role_user" migration:
 * roles now live in spatie/laravel-permission's tables (roles, model_has_roles), created by its own migration.
 *
 * Here: staff accounts that already exist get a membership ID and a one-year validity, so their ID card works.
 */
return new class extends Migration
{
    private const STAFF = ['super-admin', 'admin', 'chairperson', 'vice-chairperson', 'general-secretary', 'secretary', 'treasurer', 'executive-member', 'branch-chairperson', 'branch-secretary', 'branch-treasurer', 'membership-officer'];

    public function up(): void
    {
        // Spatie's tables have roles.guard_name; your old custom table (with slug) does not.
        if (! Schema::hasTable('roles') || ! Schema::hasColumn('roles', 'guard_name') || ! Schema::hasTable('model_has_roles')) {
            return;
        }

        $ids = DB::table('users')
            ->join('model_has_roles', fn($j) => $j->on('model_has_roles.model_id', '=', 'users.id')->where('model_has_roles.model_type', 'App\\Models\\User'))
            ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->whereIn('roles.name', self::STAFF)
            ->whereNull('users.member_no')
            ->distinct()->pluck('users.id');

        foreach ($ids as $id) {
            DB::table('users')->where('id', $id)->update([
                'member_no'             => 'GM-' . str_pad((string) $id, 4, '0', STR_PAD_LEFT),
                'member_since'          => today(),
                'membership_expires_at' => today()->addYear(),
            ]);
        }
    }

    public function down(): void
    {
        // Nothing to undo: the IDs stay.
    }
};
