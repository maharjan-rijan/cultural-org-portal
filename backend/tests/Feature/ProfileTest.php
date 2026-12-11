<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function member(string $role = 'member'): User
    {
        return tap(User::factory()->create(['password' => 'Secret123']), fn (User $u) => $u->assignRole($role));
    }

    public function test_profile_update_never_changes_the_email(): void
    {
        $user = $this->member();
        $email = $user->email;

        $this->actingAs($user, 'sanctum')->putJson('/api/v1/me/profile', [
            'name' => 'New Name', 'phone' => $user->phone, 'email' => 'hacker@example.org', 'occupation' => 'Teacher',
        ])->assertOk()->assertJsonPath('user.name', 'New Name');

        $this->assertSame($email, $user->fresh()->email);
    }

    public function test_avatar_upload_and_removal(): void
    {
        Storage::fake('public');
        $user = $this->member();

        $res = $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/me/avatar', ['avatar' => UploadedFile::fake()->image('me.jpg', 600, 400)])
            ->assertOk();

        $path = $user->fresh()->avatar_path;
        $this->assertNotNull($res->json('user.avatar_url'));
        Storage::disk('public')->assertExists($path);

        $this->actingAs($user, 'sanctum')->deleteJson('/api/v1/me/avatar')->assertOk()->assertJsonPath('user.avatar_url', null);
        Storage::disk('public')->assertMissing($path);
    }

    public function test_avatar_must_be_an_image(): void
    {
        Storage::fake('public');

        $this->actingAs($this->member(), 'sanctum')
            ->postJson('/api/v1/me/avatar', ['avatar' => UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf')])
            ->assertUnprocessable()->assertJsonValidationErrors('avatar');
    }

    public function test_password_change_checks_the_current_password(): void
    {
        $user = $this->member();

        $this->actingAs($user, 'sanctum')->putJson('/api/v1/me/password', [
            'current_password' => 'wrong', 'password' => 'Newpass123', 'password_confirmation' => 'Newpass123',
        ])->assertUnprocessable()->assertJsonValidationErrors('current_password');

        $this->actingAs($user, 'sanctum')->putJson('/api/v1/me/password', [
            'current_password' => 'Secret123', 'password' => 'Newpass123', 'password_confirmation' => 'Newpass123',
        ])->assertOk();

        $this->assertTrue(password_verify('Newpass123', $user->fresh()->password));
    }

    public function test_admin_user_list_leaves_out_the_signed_in_admin(): void
    {
        $admin = $this->member('admin');
        $other = $this->member('content-editor');

        $res = $this->actingAs($admin, 'sanctum')->getJson('/api/v1/admin/users')->assertOk();

        $ids = collect($res->json('data'))->pluck('id');
        $this->assertTrue($ids->contains($other->id));
        $this->assertFalse($ids->contains($admin->id));
    }

    public function test_admin_cannot_edit_themselves_or_a_super_admin(): void
    {
        $admin = $this->member('admin');
        $super = $this->member('super-admin');

        $this->actingAs($admin, 'sanctum')->patchJson("/api/v1/admin/users/{$admin->id}/status", ['status' => 'suspended'])->assertForbidden();
        $this->actingAs($admin, 'sanctum')->putJson("/api/v1/admin/users/{$super->id}/roles", ['roles' => ['member']])->assertForbidden();
    }
}
