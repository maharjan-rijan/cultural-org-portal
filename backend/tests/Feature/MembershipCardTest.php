<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\MembershipApplication;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MembershipCardTest extends TestCase
{
    use RefreshDatabase;

    private Branch $ktm;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
        $this->ktm = Branch::create(['name' => 'Kathmandu Branch', 'province' => 'Bagmati', 'district' => 'Kathmandu']);
    }

    private function branchAdmin(): User
    {
        $u = User::factory()->create(['branch_id' => $this->ktm->id]);
        $u->assignRole('chapter-admin');

        return $u;
    }

    public function test_approval_starts_a_one_year_membership(): void
    {
        Notification::fake();
        $app = MembershipApplication::create([
            'name' => 'New Person',
            'email' => 'new@example.com',
            'phone' => '9841234567',
            'date_of_birth' => '1990-01-01',
            'province' => 'Bagmati',
            'branch_id' => $this->ktm->id,
            'address' => 'Somewhere',
            'form_data' => ['district' => 'Kathmandu', 'municipality' => 'KMC', 'ward' => '5', 'gender' => 'female', 'tole' => 'Asan', 'profession' => 'Teacher'],
        ]);
        Sanctum::actingAs($this->branchAdmin());
        $this->postJson("/api/v1/admin/applications/{$app->id}/interview", ['interview_at' => now()->addDay()->toIso8601String(), 'venue' => 'Office'])->assertOk();
        $this->postJson("/api/v1/admin/applications/{$app->id}/decision", ['decision' => 'approved'])->assertOk();

        $user = User::where('email', 'new@example.com')->firstOrFail();
        $this->assertTrue($user->member_since->isToday());
        $this->assertTrue($user->membership_expires_at->isSameDay(today()->addYear()));
        $this->assertTrue($user->membershipIsValid());

        // The profile is filled from the application form.
        $this->assertSame('Kathmandu', $user->district);
        $this->assertSame('KMC', $user->municipality);
        $this->assertSame(5, (int) $user->ward_no);
        $this->assertSame('female', $user->gender);
        $this->assertSame('Teacher', $user->occupation);
        $this->assertSame('Asan', $user->address);
    }

    public function test_me_reports_application_status_for_a_non_member(): void
    {
        $user = User::factory()->create(['email' => 'visitor@example.com']);
        $user->assignRole('member');
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/me')->assertOk()->assertJsonPath('user.application_status', null)->assertJsonPath('user.member_no', null);

        MembershipApplication::create([
            'name' => 'V',
            'email' => 'visitor@example.com',
            'phone' => '9841234567',
            'date_of_birth' => '1990-01-01',
            'province' => 'Bagmati',
            'branch_id' => $this->ktm->id,
            'address' => 'Somewhere',
        ]);
        $this->getJson('/api/v1/me')->assertJsonPath('user.application_status', 'pending');
    }

    public function test_branch_admin_can_renew_for_another_year(): void
    {
        $member = User::factory()->create(['branch_id' => $this->ktm->id]);
        $member->forceFill(['member_no' => 'GM-0001', 'member_since' => today()->subYear(), 'membership_expires_at' => today()->subDay()])->save();
        $member->assignRole('member');
        $this->assertFalse($member->fresh()->membershipIsValid());

        Sanctum::actingAs($this->branchAdmin());
        $this->postJson("/api/v1/admin/members/{$member->id}/renew")->assertOk()->assertJsonPath('data.membership', 'valid');
        $this->assertTrue($member->fresh()->membership_expires_at->isSameDay(today()->addYear()));
    }
}
