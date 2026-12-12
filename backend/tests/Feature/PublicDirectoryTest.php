<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\Committee;
use App\Models\MemberPosition;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PublicDirectoryTest extends TestCase
{
    use RefreshDatabase;

    private Branch $ktm;
    private Branch $pkr;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
        $this->ktm = Branch::create(['name' => 'Kathmandu Branch', 'province' => 'Bagmati', 'district' => 'Kathmandu']);
        $this->pkr = Branch::create(['name' => 'Pokhara Branch', 'province' => 'Gandaki', 'district' => 'Kaski']);
    }

    private function holder(string $role, string $name, ?Branch $branch = null, string $status = 'active'): User
    {
        $u = User::factory()->create(['name' => $name, 'branch_id' => $branch?->id]);
        $u->forceFill(['status' => $status, 'member_no' => 'GM-'.str_pad((string) $u->id, 4, '0', STR_PAD_LEFT)])->save();
        $u->assignRole($role);

        return $u;
    }

    public function test_central_committee_shows_all_six_roles_in_order(): void
    {
        foreach (['executive-member' => 'Eli Exec', 'treasurer' => 'Tina Treasurer', 'general-secretary' => 'Gita Gen', 'secretary' => 'Sita Secretary',
            'vice-chairperson' => 'Vera Vice', 'chairperson' => 'Charu Chair'] as $role => $name) {
            $this->holder($role, $name);
        }
        $this->holder('secretary', 'Suspended Sam', null, 'suspended');
        $this->holder('branch-chairperson', 'Branch Person', $this->ktm); // not central

        $res = $this->getJson('/api/v1/committee/central')->assertOk();

        $groups = $res->json('data.groups');
        $this->assertSame(['Charu Chair', 'Vera Vice', 'Gita Gen', 'Sita Secretary', 'Tina Treasurer'], array_column($groups[0]['members'], 'name'));
        $this->assertSame(['Eli Exec'], array_column($groups[1]['members'], 'name'));
        $this->assertStringNotContainsString('@', $res->getContent());
    }

    public function test_provincial_district_and_local_committees_show_only_chairperson_and_secretary(): void
    {
        $c = Committee::create(['level' => 'district', 'name' => 'Kaski District Committee', 'province' => 'Gandaki', 'district' => 'Kaski', 'term' => '2081 - 2085 BS']);
        $c->posts()->create(['position' => 'chairperson', 'name' => 'Typed Chair']);
        $linked = $this->holder('member', 'Linked Secretary');
        $c->posts()->create(['position' => 'secretary', 'user_id' => $linked->id]);
        Committee::create(['level' => 'provincial', 'name' => 'Gandaki Provincial Committee', 'province' => 'Gandaki']);

        $rows = $this->getJson('/api/v1/committee/district')->assertOk()->json('data');

        $this->assertCount(1, $rows);
        $this->assertSame('Typed Chair', $rows[0]['chairperson']['name']);
        $this->assertSame('Linked Secretary', $rows[0]['secretary']['name']);
        $this->assertSame('Kaski, Gandaki', $rows[0]['area']);
        $this->assertNull($this->getJson('/api/v1/committee/provincial')->json('data.0.chairperson')); // no post yet
        $this->getJson('/api/v1/committee/nonsense')->assertNotFound();
    }

    public function test_admin_can_create_a_committee_with_posts(): void
    {
        Sanctum::actingAs($this->holder('admin', 'Admin'));

        $this->postJson('/api/v1/admin/committees', [
            'level' => 'local', 'name' => 'Pokhara Metropolitan City Committee', 'province' => 'Gandaki', 'district' => 'Kaski', 'type' => 'Metropolitan',
            'posts' => ['chairperson' => ['name' => 'Chair Name'], 'secretary' => ['name' => 'Sec Name']],
        ])->assertCreated();

        $this->assertSame('Sec Name', $this->getJson('/api/v1/committee/local')->json('data.0.secretary.name'));

        Sanctum::actingAs($this->holder('branch-chairperson', 'Branch Chair', $this->ktm));
        $this->postJson('/api/v1/admin/committees', ['level' => 'local', 'name' => 'X', 'province' => 'Y'])->assertForbidden();
    }

    public function test_branch_directory_shows_only_each_branchs_chairperson_and_secretary(): void
    {
        $this->holder('branch-secretary', 'Sunil Secretary', $this->ktm);
        $this->holder('branch-chairperson', 'Kiran Chair', $this->ktm);
        $this->holder('branch-treasurer', 'Hidden Treasurer', $this->ktm);
        $this->holder('membership-officer', 'Hidden Officer', $this->ktm);
        $this->holder('branch-chairperson', 'Pema Chair', $this->pkr);

        $rows = collect($this->getJson('/api/v1/branches/directory')->assertOk()->json('data'))->keyBy('name');

        $this->assertSame(['Kiran Chair', 'Sunil Secretary'], array_column($rows['Kathmandu Branch']['committee'], 'name'));
        $this->assertSame('Kiran Chair', $rows['Kathmandu Branch']['contact']);
        $this->assertSame(['Pema Chair'], array_column($rows['Pokhara Branch']['committee'], 'name'));
        $this->assertArrayNotHasKey('team', $rows['Kathmandu Branch']);
    }

    public function test_position_lists_show_appointed_people_with_their_branch_and_never_general_members(): void
    {
        $chair = $this->holder('branch-chairperson', 'Kiran Chair', $this->ktm);
        $a = $this->holder('member', 'Anil Advisor', $this->ktm);
        $b = $this->holder('member', 'Bina Advisor', $this->pkr);
        $plain = $this->holder('member', 'Plain Member', $this->ktm);
        $gone = $this->holder('member', 'Ended Advisor', $this->ktm);
        foreach ([$a, $b, $gone] as $u) {
            MemberPosition::create(['user_id' => $u->id, 'position' => 'advisor', 'branch_id' => $u->branch_id, 'appointed_by' => $chair->id, 'appointed_at' => now(), 'ended_at' => $u->is($gone) ? now() : null]);
        }

        $rows = $this->getJson('/api/v1/members/positions/advisor')->assertOk()->json('data');

        $this->assertSame(['Anil Advisor', 'Bina Advisor'], array_column($rows, 'name'));
        $this->assertSame(['Kathmandu Branch', 'Pokhara Branch'], array_column(array_column($rows, 'branch'), 'name'));
        $this->assertNotContains('Plain Member', array_column($rows, 'name'));
        $this->getJson('/api/v1/members/positions/general')->assertNotFound();
    }

    public function test_member_list_is_all_branches_for_central_roles_and_one_branch_for_branch_roles(): void
    {
        $this->holder('member', 'Ktm Member', $this->ktm);
        $this->holder('member', 'Pkr Member', $this->pkr);

        Sanctum::actingAs($this->holder('treasurer', 'Central Treasurer'));
        $names = array_column($this->getJson('/api/v1/admin/members')->assertOk()->json('data'), 'name');
        $this->assertContains('Ktm Member', $names);
        $this->assertContains('Pkr Member', $names);

        Sanctum::actingAs($this->holder('branch-treasurer', 'Ktm Treasurer', $this->ktm));
        $names = array_column($this->getJson('/api/v1/admin/members')->assertOk()->json('data'), 'name');
        $this->assertContains('Ktm Member', $names);
        $this->assertNotContains('Pkr Member', $names);

        $this->getJson('/api/v1/admin/members?branch_id='.$this->pkr->id)->assertOk()->assertJsonCount(0, 'data'); // cannot peek at another branch
    }
}
