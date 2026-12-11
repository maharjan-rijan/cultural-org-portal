<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\MemberPosition;
use App\Models\MembershipApplication;
use App\Models\PositionRequest;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApprovalFlowTest extends TestCase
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

    private function staff(string $role, ?Branch $branch = null): User
    {
        $u = User::factory()->create(['branch_id' => $branch?->id]);
        $u->assignRole($role);

        return $u;
    }

    private function member(Branch $branch): User
    {
        $u = User::factory()->create(['branch_id' => $branch->id]);
        $u->forceFill(['member_no' => 'GM-'.str_pad((string) $u->id, 4, '0', STR_PAD_LEFT)])->save();
        $u->assignRole('member');

        return $u;
    }

    private function application(Branch $branch, string $email = 'new@example.com'): MembershipApplication
    {
        return MembershipApplication::create([
            'name' => 'New Person', 'email' => $email, 'phone' => '9841234567', 'date_of_birth' => '1990-01-01',
            'province' => $branch->province, 'branch_id' => $branch->id, 'address' => 'Somewhere',
        ]);
    }

    public function test_public_can_apply_with_a_branch(): void
    {
        $this->postJson('/api/v1/membership/applications', [
            'name' => 'Sita Rai', 'email' => 'sita@example.com', 'phone' => '9841234567', 'date_of_birth' => '1995-05-05',
            'province' => 'Bagmati', 'branch_id' => $this->ktm->id, 'address' => 'Ward 4',
        ])->assertCreated()->assertJsonStructure(['reference']);

        $this->postJson('/api/v1/membership/applications', ['name' => 'X'])->assertUnprocessable();
    }

    public function test_branch_admin_sees_only_own_branch_applications_and_members(): void
    {
        $this->application($this->ktm, 'a@example.com');
        $this->application($this->pkr, 'b@example.com');
        $this->member($this->ktm);
        $this->member($this->pkr);

        Sanctum::actingAs($this->staff('chapter-admin', $this->ktm));

        $this->getJson('/api/v1/admin/applications')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/admin/members')->assertOk()->assertJsonCount(1, 'data');
    }

    public function test_admin_sees_every_branch_but_cannot_decide_a_general_application(): void
    {
        $app = $this->application($this->ktm);
        $this->application($this->pkr, 'b@example.com');
        $this->member($this->ktm);
        $this->member($this->pkr);

        Sanctum::actingAs($this->staff('admin'));

        $this->getJson('/api/v1/admin/applications')->assertOk()->assertJsonCount(2, 'data')->assertJsonPath('data.0.can_decide', false);
        $this->getJson('/api/v1/admin/members')->assertOk()->assertJsonCount(2, 'data');
        $this->postJson("/api/v1/admin/applications/{$app->id}/decision", ['decision' => 'approved'])->assertForbidden();
    }

    public function test_branch_admin_approval_creates_a_member_account(): void
    {
        Notification::fake();
        $app = $this->application($this->ktm);
        Sanctum::actingAs($this->staff('chapter-admin', $this->ktm));

        $this->postJson("/api/v1/admin/applications/{$app->id}/decision", ['decision' => 'approved'])->assertOk();

        $user = User::where('email', 'new@example.com')->firstOrFail();
        $this->assertNotNull($user->member_no);
        $this->assertSame($this->ktm->id, $user->branch_id);
        $this->assertTrue($user->hasRole('member'));
        $this->assertSame('approved', $app->fresh()->status);

        $this->postJson("/api/v1/admin/applications/{$app->id}/decision", ['decision' => 'rejected', 'reason' => 'x'])->assertStatus(409);
    }

    public function test_rejecting_needs_a_reason_and_other_branch_is_forbidden(): void
    {
        Notification::fake();
        $own = $this->application($this->ktm);
        $other = $this->application($this->pkr, 'b@example.com');
        Sanctum::actingAs($this->staff('chapter-admin', $this->ktm));

        $this->postJson("/api/v1/admin/applications/{$own->id}/decision", ['decision' => 'rejected'])->assertUnprocessable();
        $this->postJson("/api/v1/admin/applications/{$own->id}/decision", ['decision' => 'rejected', 'reason' => 'Incomplete'])->assertOk();
        $this->postJson("/api/v1/admin/applications/{$other->id}/decision", ['decision' => 'approved'])->assertForbidden();
        $this->assertDatabaseMissing('users', ['email' => 'b@example.com']);
    }

    public function test_branch_admin_nominates_and_admin_approves_a_position(): void
    {
        $nominee = $this->member($this->ktm);

        Sanctum::actingAs($this->staff('chapter-admin', $this->ktm));
        $id = $this->postJson('/api/v1/admin/position-requests', ['user_id' => $nominee->id, 'position' => 'advisor'])
            ->assertCreated()->json('data.id');

        // A branch admin cannot approve.
        $this->postJson("/api/v1/admin/position-requests/{$id}/decision", ['decision' => 'approved'])->assertForbidden();

        Sanctum::actingAs($this->staff('admin'));
        $this->postJson("/api/v1/admin/position-requests/{$id}/decision", ['decision' => 'approved'])->assertOk();

        $this->assertSame(1, MemberPosition::active()->where('user_id', $nominee->id)->where('position', 'advisor')->count());
        $this->assertSame('approved', PositionRequest::find($id)->status);
    }

    public function test_branch_admin_cannot_nominate_another_branchs_member(): void
    {
        $outsider = $this->member($this->pkr);
        Sanctum::actingAs($this->staff('chapter-admin', $this->ktm));

        $this->postJson('/api/v1/admin/position-requests', ['user_id' => $outsider->id, 'position' => 'executive'])->assertForbidden();
    }

    public function test_admin_can_appoint_and_end_a_position(): void
    {
        $member = $this->member($this->pkr);
        Sanctum::actingAs($this->staff('admin'));

        $id = $this->postJson('/api/v1/admin/positions', ['user_id' => $member->id, 'position' => 'office-manager'])->assertCreated()->json('data.id');
        $this->deleteJson("/api/v1/admin/positions/{$id}")->assertOk();
        $this->assertSame(0, MemberPosition::active()->count());
    }

    public function test_branch_admin_manages_only_own_branch_members(): void
    {
        $mine = $this->member($this->ktm);
        $theirs = $this->member($this->pkr);
        Sanctum::actingAs($this->staff('chapter-admin', $this->ktm));

        $this->patchJson("/api/v1/admin/members/{$mine->id}/status", ['status' => 'suspended'])->assertOk();
        $this->assertSame('suspended', $mine->fresh()->status);
        $this->patchJson("/api/v1/admin/members/{$theirs->id}/status", ['status' => 'suspended'])->assertForbidden();
    }

    public function test_plain_member_cannot_open_admin_endpoints(): void
    {
        Sanctum::actingAs($this->member($this->ktm));

        $this->getJson('/api/v1/admin/applications')->assertForbidden();
        $this->getJson('/api/v1/admin/members')->assertForbidden();
    }
}
