<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class NotificationsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function as(string $role): User
    {
        $u = User::factory()->create();
        $u->assignRole($role);
        Sanctum::actingAs($u);

        return $u;
    }

    public function test_a_contact_message_alerts_central_staff_and_each_person_reads_only_their_own(): void
    {
        $admin = User::factory()->create(); $admin->assignRole('admin');
        $other = User::factory()->create(); $other->assignRole('treasurer');

        $this->postJson('/api/v1/contact', ['name' => 'Sita', 'email' => 's@example.com', 'subject' => 'general', 'message' => 'Hello, I have a question.'])->assertCreated();

        Sanctum::actingAs($admin);
        $res = $this->getJson('/api/v1/me/notifications')->assertOk()->assertJsonPath('unread', 1);
        $id = $res->json('data.0.id');
        $this->assertSame('/admin/messages', $res->json('data.0.url'));

        Sanctum::actingAs($other);
        $this->getJson('/api/v1/me/notifications')->assertJsonPath('unread', 0);
        $this->postJson("/api/v1/me/notifications/{$id}/read")->assertNotFound();   // not theirs

        Sanctum::actingAs($admin);
        $this->postJson("/api/v1/me/notifications/{$id}/read")->assertOk()->assertJsonPath('unread', 0);
    }

    public function test_mark_all_as_read(): void
    {
        $u = $this->as('member');
        foreach (['a', 'b'] as $t) {
            $u->notify(new \App\Notifications\InApp($t));
        }
        $this->getJson('/api/v1/me/notifications')->assertJsonPath('unread', 2);
        $this->postJson('/api/v1/me/notifications/read-all')->assertOk()->assertJsonPath('unread', 0);
    }
}
