<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\User;
use App\Support\Access;
use App\Support\Permissions;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CharterRolesTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_creates_the_charter_roles_and_none_of_the_old_ones(): void
    {
        $this->seed(RoleSeeder::class);

        $this->assertEqualsCanonicalizing(Permissions::ROLES, Role::pluck('name')->all());
        foreach (['content-editor', 'reviewer', 'event-manager', 'chapter-admin'] as $old) {
            $this->assertDatabaseMissing('roles', ['name' => $old]);
        }
    }

    public function test_central_committee_sees_every_branch_and_branch_committee_only_their_own(): void
    {
        $this->seed(RoleSeeder::class);
        $a = Branch::create(['name' => 'A', 'province' => 'Bagmati', 'district' => 'Kathmandu']);

        $secretary = User::factory()->create();
        $secretary->assignRole('general-secretary');
        $this->assertNull(Access::branchId($secretary));

        $treasurer = User::factory()->create(['branch_id' => $a->id]);
        $treasurer->assignRole('branch-treasurer');
        $this->assertSame($a->id, Access::branchId($treasurer));

        $noBranch = User::factory()->create();
        $noBranch->assignRole('branch-secretary');
        $this->assertSame(0, Access::branchId($noBranch));
    }
}
