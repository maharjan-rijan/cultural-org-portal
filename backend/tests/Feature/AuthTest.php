<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function userWithRole(string $role, array $attrs = []): User
    {
        $user = User::factory()->create($attrs);
        $user->assignRole($role);

        return $user;
    }

    public function test_register_creates_member_and_sends_verification(): void
    {
        Notification::fake();

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Test User',
            'email' => 'New@Example.org',
            'phone' => '+977 9812345678',
            'password' => 'Secret123',
            'password_confirmation' => 'Secret123',
        ])->assertCreated();

        $user = User::where('email', 'new@example.org')->firstOrFail();
        $this->assertSame('9812345678', $user->phone);
        $this->assertTrue($user->hasRole('member'));
        Notification::assertSentTo($user, VerifyEmail::class);
    }

    public function test_register_validates_input(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'A',
            'email' => 'bad',
            'phone' => '123',
            'password' => 'short',
            'password_confirmation' => 'x',
        ])->assertUnprocessable()->assertJsonValidationErrors(['name', 'email', 'phone', 'password']);
    }

    public function test_login_with_email_and_with_phone(): void
    {
        $user = $this->userWithRole('admin', ['password' => 'Secret123']);

        $this->postJson('/api/v1/auth/login', ['identifier' => $user->email, 'password' => 'Secret123'])
            ->assertOk()->assertJsonStructure(['token', 'user' => ['id', 'name', 'roles', 'permissions']])
            ->assertJsonPath('user.roles', ['admin']);

        $this->postJson('/api/v1/auth/login', ['identifier' => '+977' . $user->phone, 'password' => 'Secret123'])->assertOk();
    }

    public function test_wrong_password_is_a_field_error(): void
    {
        $user = $this->userWithRole('member', ['password' => 'Secret123']);

        $this->postJson('/api/v1/auth/login', ['identifier' => $user->email, 'password' => 'nope'])
            ->assertUnprocessable()->assertJsonValidationErrors(['identifier']);
    }

    public function test_unverified_and_suspended_users_cannot_sign_in(): void
    {
        $a = $this->userWithRole('member', ['email_verified_at' => null]);
        $b = $this->userWithRole('member', ['status' => 'suspended']);

        $this->postJson('/api/v1/auth/login', ['identifier' => $a->email, 'password' => 'Password@123'])->assertForbidden();
        $this->postJson('/api/v1/auth/login', ['identifier' => $b->email, 'password' => 'Password@123'])->assertForbidden();
    }

    public function test_me_requires_a_token_and_logout_revokes_it(): void
    {
        $user = $this->userWithRole('member');

        $this->getJson('/api/v1/me')->assertUnauthorized();

        $token = $this->postJson('/api/v1/auth/login', ['identifier' => $user->email, 'password' => 'Password@123'])->json('token');

        $this->withToken($token)->getJson('/api/v1/me')->assertOk()->assertJsonPath('user.email', $user->email);

        $this->withToken($token)->postJson('/api/v1/auth/logout')->assertOk();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_permissions_are_enforced_by_role(): void
    {
        $member = $this->userWithRole('member');
        $staff = $this->userWithRole('content-editor');
        $super = $this->userWithRole('super-admin');

        $this->actingAs($member, 'sanctum')->getJson('/api/v1/admin/ping')->assertForbidden();
        $this->actingAs($staff, 'sanctum')->getJson('/api/v1/admin/ping')->assertOk();
        $this->actingAs($super, 'sanctum')->getJson('/api/v1/admin/ping')->assertOk();
    }
}
