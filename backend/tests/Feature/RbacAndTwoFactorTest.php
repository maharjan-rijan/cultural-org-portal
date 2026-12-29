<?php

namespace Tests\Feature;

use App\Mail\TwoFactorCodeMail;
use App\Models\Branch;
use App\Models\ContentItem;
use App\Models\User;
use App\Support\Rbac;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class RbacAndTwoFactorTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function user(string $role, ?Branch $branch = null): User
    {
        $u = User::factory()->create(['branch_id' => $branch?->id]);
        $u->assignRole($role);

        return $u;
    }

    /** The matrix, cell by cell, for the roles that matter most. */
    public function test_the_matrix_is_applied_to_the_charter_roles(): void
    {
        $can = fn (string $role, string $perm) => Gate::forUser($this->user($role))->allows($perm);

        // Finance officer = treasurer: full fees and donations, no content.
        $this->assertTrue($can('treasurer', 'fees.create'));
        $this->assertTrue($can('treasurer', 'donations.delete'));
        $this->assertFalse($can('treasurer', 'news.create'));
        $this->assertTrue($can('treasurer', 'audit.read'));
        $this->assertTrue($can('branch-treasurer', 'fees.update'));

        // Admin and the general secretary can only read fees and donations.
        foreach (['admin', 'general-secretary'] as $role) {
            $this->assertTrue($can($role, 'fees.read'));
            $this->assertTrue($can($role, 'news.publish'));
            $this->assertFalse($can($role, 'fees.update'));
        }
        $this->assertTrue($can('admin', 'users.delete'));
        $this->assertFalse($can('general-secretary', 'users.update'));

        // Editor (secretary, branch secretary) writes but cannot publish. Publisher (chairperson) publishes but cannot edit.
        foreach (['secretary', 'branch-secretary'] as $role) {
            $this->assertTrue($can($role, 'news.update'));
            $this->assertFalse($can($role, 'news.publish'));
            $this->assertFalse($can($role, 'news.delete'));
        }
        $this->assertTrue($can('chairperson', 'news.publish'));
        $this->assertFalse($can('chairperson', 'news.update'));

        // Event manager (vice-chairperson) manages events; membership officer updates fees but cannot create them.
        $this->assertTrue($can('vice-chairperson', 'events.delete'));
        $this->assertTrue($can('membership-officer', 'fees.update'));
        $this->assertFalse($can('membership-officer', 'fees.create'));
        $this->assertTrue($can('membership-officer', 'members.publish'));

        // Member: reads content, may donate and send messages, cannot write.
        $this->assertTrue($can('member', 'donations.create'));
        $this->assertTrue($can('member', 'messages.create'));
        $this->assertFalse($can('member', 'news.create'));
        $this->assertFalse($can('member', 'fees.create'));

        // Super admin passes everything, including the audit log.
        $this->assertTrue($can('super-admin', 'audit.delete'));
    }

    public function test_every_role_has_a_responsibility_text_and_every_matrix_module_is_known(): void
    {
        foreach (\App\Support\Permissions::ROLES as $role) {
            $this->assertArrayHasKey($role, Rbac::RESPONSIBILITIES);
            $this->assertArrayHasKey($role, Rbac::ASSIGN);
        }
        foreach (Rbac::PROFILES as $profile => $modules) {
            foreach ($modules as $module => $letters) {
                $this->assertArrayHasKey($module, Rbac::MODULES, "$profile uses an unknown module");
                $this->assertMatchesRegularExpression('/^[CRUDP]+$/', $letters);
            }
        }
    }

    public function test_an_editor_cannot_publish_and_a_publisher_can(): void
    {
        $editor = $this->user('secretary');
        Sanctum::actingAs($editor);
        $body = ['title' => 'Notice', 'category' => 'Notice', 'date' => now()->addDay()->toDateString(), 'status' => 'published'];
        $this->postJson('/api/v1/admin/content/news', $body)->assertUnprocessable();
        $id = $this->postJson('/api/v1/admin/content/news', [...$body, 'status' => 'review'])->assertCreated()->json('data.id');
        $this->patchJson("/api/v1/admin/content/news/{$id}/status", ['status' => 'published'])->assertForbidden();

        // Editing a draft cannot sneak it into "published".
        $this->putJson("/api/v1/admin/content/news/{$id}", [...$body, 'status' => 'published'])->assertUnprocessable();

        Sanctum::actingAs($this->user('chairperson'));
        $this->getJson('/api/v1/admin/content/news')->assertOk()->assertJsonCount(1, 'data');
        $this->patchJson("/api/v1/admin/content/news/{$id}/status", ['status' => 'published'])->assertOk()->assertJsonPath('data.status', 'published');
        $this->putJson("/api/v1/admin/content/news/{$id}", $body)->assertForbidden();   // publishers do not edit
        $this->postJson('/api/v1/admin/content/news', $body)->assertForbidden();
        $this->getJson('/api/v1/content/news')->assertJsonCount(1, 'data');

        // The editor edits live content but it stays live, and cannot delete.
        Sanctum::actingAs($editor);
        $this->putJson("/api/v1/admin/content/news/{$id}", [...$body, 'title' => 'Notice v2', 'status' => 'draft'])->assertOk()->assertJsonPath('data.status', 'published');
        $this->deleteJson("/api/v1/admin/content/news/{$id}")->assertForbidden();
        Sanctum::actingAs($this->user('admin'));
        $this->deleteJson("/api/v1/admin/content/news/{$id}")->assertOk();
    }

    public function test_office_roles_need_the_emailed_code_but_members_do_not(): void
    {
        Mail::fake();
        $staff = $this->user('treasurer');
        $token = $staff->createToken('t')->plainTextToken;
        $h = ['Authorization' => "Bearer {$token}"];

        $this->getJson('/api/v1/admin/ping', $h)->assertForbidden()->assertJsonPath('code', 'two_factor_required');
        $this->getJson('/api/v1/auth/two-factor', $h)->assertOk()->assertJsonPath('required', true)->assertJsonPath('passed', false);

        $this->postJson('/api/v1/auth/two-factor/send', [], $h)->assertOk();
        $code = null;
        Mail::assertSent(TwoFactorCodeMail::class, function ($m) use (&$code) { $code = $m->code; return true; });

        $this->postJson('/api/v1/auth/two-factor/verify', ['code' => $code === '000000' ? '111111' : '000000'], $h)->assertUnprocessable();
        $this->postJson('/api/v1/auth/two-factor/verify', ['code' => $code], $h)->assertOk()->assertJsonPath('passed', true);
        $this->getJson('/api/v1/admin/ping', $h)->assertOk();

        // Only the first login asks: a later login (new token) goes straight in.
        $this->assertNotNull($staff->fresh()->two_factor_confirmed_at);
        $other = $staff->createToken('t2')->plainTextToken;
        $this->getJson('/api/v1/admin/ping', ['Authorization' => "Bearer {$other}"])->assertOk();

        // Until it is reset (for example after an email change), then the next login asks again.
        \App\Support\TwoFactor::reset($staff);
        $third = $staff->createToken('t3')->plainTextToken;
        $this->getJson('/api/v1/admin/ping', ['Authorization' => "Bearer {$third}"])->assertForbidden();

        // A plain member is never asked.
        $member = $this->user('member');
        $mt = $member->createToken('m')->plainTextToken;
        $this->getJson('/api/v1/auth/two-factor', ['Authorization' => "Bearer {$mt}"])->assertOk()->assertJsonPath('required', false)->assertJsonPath('passed', true);
    }

    public function test_the_code_stops_working_after_too_many_wrong_tries(): void
    {
        Mail::fake();
        $staff = $this->user('admin');
        $h = ['Authorization' => 'Bearer '.$staff->createToken('t')->plainTextToken];
        $this->postJson('/api/v1/auth/two-factor/send', [], $h)->assertOk();
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/auth/two-factor/verify', ['code' => '123456'], $h);
        }
        $code = null;
        Mail::assertSent(TwoFactorCodeMail::class, function ($m) use (&$code) { $code = $m->code; return true; });
        $this->postJson('/api/v1/auth/two-factor/verify', ['code' => $code], $h)->assertUnprocessable();
    }
}
