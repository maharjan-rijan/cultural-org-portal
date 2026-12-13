<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\ExecutiveApplication;
use App\Models\User;
use App\Notifications\ExecutiveApplicationDecided;
use App\Notifications\ExecutiveInterviewScheduled;
use App\Notifications\NewExecutiveApplication;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ExecutiveApplicationTest extends TestCase
{
    use RefreshDatabase;

    private Branch $ktm;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
        Storage::fake('public');
        Notification::fake();
        $this->ktm = Branch::create(['name' => 'Kathmandu Branch', 'province' => 'Bagmati', 'district' => 'Kathmandu']);
    }

    private function person(string $role, bool $member = true): User
    {
        $u = User::factory()->create(['branch_id' => $this->ktm->id]);
        $u->forceFill(['status' => 'active', 'member_no' => $member ? 'GM-'.str_pad((string) $u->id, 4, '0', STR_PAD_LEFT) : null])->save();
        $u->assignRole($role);

        return $u;
    }

    private function payload(): array
    {
        return [
            'position' => 'Executive Member', 'committee_level' => 'Central', 'department' => 'Newar Culture and Traditions',
            'branch_id' => $this->ktm->id, 'photo' => UploadedFile::fake()->image('me.jpg'),
            'form' => ['education' => 'BA', 'plan' => 'Run workshops'],
        ];
    }

    public function test_a_member_applies_and_the_central_secretary_is_told(): void
    {
        $secretary = $this->person('secretary');
        Sanctum::actingAs($this->person('member'));

        $res = $this->post('/api/v1/me/executive-application', $this->payload(), ['Accept' => 'application/json'])->assertCreated();

        $this->assertStringStartsWith('EX-', $res->json('reference'));
        Notification::assertSentTo($secretary, NewExecutiveApplication::class);
        $this->getJson('/api/v1/me/executive-application')->assertOk()->assertJsonPath('data.status', 'pending');
        $this->post('/api/v1/me/executive-application', $this->payload(), ['Accept' => 'application/json'])->assertStatus(422); // one at a time
    }

    public function test_the_saved_profile_photo_is_used_when_no_new_photo_is_sent(): void
    {
        $member = $this->person('member');
        Storage::disk('public')->put('avatars/me.jpg', 'x');
        $member->forceFill(['avatar_path' => 'avatars/me.jpg'])->save();
        Sanctum::actingAs($member);

        $payload = $this->payload();
        unset($payload['photo']);
        $this->post('/api/v1/me/executive-application', $payload, ['Accept' => 'application/json'])->assertCreated();

        $path = ExecutiveApplication::first()->photo_path;
        $this->assertStringStartsWith('executive-applications/photos/', $path);
        Storage::disk('public')->assertExists($path);
        $this->assertSame('avatars/me.jpg', $member->fresh()->savedPhotoPath());
    }

    public function test_the_photo_of_the_approved_membership_application_is_used_when_there_is_no_profile_photo(): void
    {
        $member = $this->person('member');
        Storage::disk('public')->put('applications/photos/a.jpg', 'x');
        \App\Models\MembershipApplication::create(['name' => 'N', 'email' => $member->email, 'phone' => '9811111111', 'date_of_birth' => '2000-01-01', 'province' => 'Bagmati', 'address' => 'Kathmandu', 'branch_id' => $this->ktm->id, 'photo_path' => 'applications/photos/a.jpg'])
            ->forceFill(['status' => 'approved', 'user_id' => $member->id])->save();
        $this->assertSame('applications/photos/a.jpg', $member->fresh()->savedPhotoPath());
        Sanctum::actingAs($member);

        $payload = $this->payload();
        unset($payload['photo']);
        $this->post('/api/v1/me/executive-application', $payload, ['Accept' => 'application/json'])->assertCreated();
    }

    public function test_without_any_saved_photo_a_photo_is_required(): void
    {
        Sanctum::actingAs($this->person('member'));
        $payload = $this->payload();
        unset($payload['photo']);
        $this->post('/api/v1/me/executive-application', $payload, ['Accept' => 'application/json'])->assertStatus(422)->assertJsonValidationErrors('photo');
    }

    public function test_only_active_plain_members_can_apply(): void
    {
        Sanctum::actingAs($this->person('member', false)); // registered but not a member yet
        $this->post('/api/v1/me/executive-application', $this->payload(), ['Accept' => 'application/json'])->assertForbidden();

        Sanctum::actingAs($this->person('treasurer')); // already on the committee
        $this->post('/api/v1/me/executive-application', $this->payload(), ['Accept' => 'application/json'])->assertForbidden();
    }

    public function test_secretary_interviews_then_approves_and_the_member_becomes_an_executive_member(): void
    {
        $applicant = $this->person('member');
        $app = $this->makeApplication($applicant);

        Sanctum::actingAs($this->person('secretary'));
        $this->getJson('/api/v1/admin/executive-applications')->assertOk()->assertJsonPath('data.0.can_schedule', true);

        $this->postJson("/api/v1/admin/executive-applications/{$app->id}/decision", ['decision' => 'approved'])->assertStatus(422); // interview first
        $this->postJson("/api/v1/admin/executive-applications/{$app->id}/interview", ['interview_at' => now()->addDay()->toIso8601String(), 'venue' => 'Central office'])->assertOk();
        Notification::assertSentTo($applicant, ExecutiveInterviewScheduled::class);

        $this->postJson("/api/v1/admin/executive-applications/{$app->id}/decision", ['decision' => 'approved'])->assertOk();
        Notification::assertSentTo($applicant, ExecutiveApplicationDecided::class);
        $this->assertTrue($applicant->fresh()->hasRole('executive-member'));
        $this->postJson("/api/v1/admin/executive-applications/{$app->id}/decision", ['decision' => 'rejected', 'reason' => 'late'])->assertStatus(409); // already decided
    }

    public function test_rejecting_needs_a_reason_and_keeps_the_role(): void
    {
        $applicant = $this->person('member');
        $app = $this->makeApplication($applicant);

        Sanctum::actingAs($this->person('secretary'));
        $this->postJson("/api/v1/admin/executive-applications/{$app->id}/decision", ['decision' => 'rejected'])->assertStatus(422);
        $this->postJson("/api/v1/admin/executive-applications/{$app->id}/decision", ['decision' => 'rejected', 'reason' => 'Not this term'])->assertOk();

        $this->assertSame('rejected', $app->fresh()->status);
        $this->assertTrue($applicant->fresh()->hasRole('member'));
        $this->assertFalse($applicant->fresh()->hasRole('executive-member'));
    }

    public function test_others_can_review_at_most_and_branch_roles_see_nothing(): void
    {
        $app = $this->makeApplication($this->person('member'));

        Sanctum::actingAs($this->person('chairperson'));
        $this->getJson('/api/v1/admin/executive-applications')->assertOk()->assertJsonPath('data.0.can_schedule', false);
        $this->postJson("/api/v1/admin/executive-applications/{$app->id}/interview", ['interview_at' => now()->addDay()->toIso8601String(), 'venue' => 'X'])->assertForbidden();

        Sanctum::actingAs($this->person('admin'));
        $this->postJson("/api/v1/admin/executive-applications/{$app->id}/decision", ['decision' => 'rejected', 'reason' => 'x'])->assertForbidden();

        Sanctum::actingAs($this->person('branch-chairperson'));
        $this->getJson('/api/v1/admin/executive-applications')->assertForbidden();
    }

    private function makeApplication(User $applicant): ExecutiveApplication
    {
        $app = ExecutiveApplication::create(['user_id' => $applicant->id, 'branch_id' => $this->ktm->id, 'position' => 'Executive Member', 'form_data' => []]);
        $app->forceFill(['reference' => 'EX-'.str_pad((string) $app->id, 6, '0', STR_PAD_LEFT)])->save();

        return $app;
    }
}
