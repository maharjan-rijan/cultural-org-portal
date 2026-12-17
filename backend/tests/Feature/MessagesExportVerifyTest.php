<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\ContactMessage;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MessagesExportVerifyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function as(string $role, ?Branch $branch = null): User
    {
        $u = User::factory()->create(['branch_id' => $branch?->id]);
        $u->assignRole($role);
        Sanctum::actingAs($u);

        return $u;
    }

    private function payload(array $over = []): array
    {
        return ['name' => 'Sita', 'email' => 'sita@example.com', 'subject' => 'general', 'message' => 'Hello, I have a question.', ...$over];
    }

    public function test_the_contact_form_stores_a_message_and_ignores_robots(): void
    {
        $this->postJson('/api/v1/contact', $this->payload())->assertCreated();
        $this->postJson('/api/v1/contact', $this->payload(['website' => 'spam.com']))->assertCreated();
        $this->postJson('/api/v1/contact', $this->payload(['message' => 'short']))->assertStatus(422);

        $this->assertSame(1, ContactMessage::count());
    }

    public function test_central_roles_read_and_manage_messages_but_branch_roles_never_see_them(): void
    {
        ContactMessage::create($this->payload());
        $branch = Branch::create(['name' => 'Kathmandu Branch', 'province' => 'Bagmati', 'district' => 'Kathmandu']);

        $this->as('membership-officer', $branch);
        $this->getJson('/api/v1/admin/messages')->assertForbidden();

        $this->as('secretary');
        $this->getJson('/api/v1/admin/messages')->assertForbidden(); // the matrix gives the secretary no Messages access

        $this->as('admin');
        $id = $this->getJson('/api/v1/admin/messages')->assertOk()->assertJsonPath('meta.unread', 1)->json('data.0.id');
        $this->patchJson("/api/v1/admin/messages/{$id}", ['read' => true])->assertOk()->assertJsonPath('data.read', true);
        $this->deleteJson("/api/v1/admin/messages/{$id}")->assertOk();
        $this->assertSame(0, ContactMessage::count());
    }

    public function test_the_member_export_is_scoped_and_protects_against_formulas(): void
    {
        $ktm = Branch::create(['name' => 'Kathmandu Branch', 'province' => 'Bagmati', 'district' => 'Kathmandu']);
        $pkr = Branch::create(['name' => 'Pokhara Branch', 'province' => 'Gandaki', 'district' => 'Kaski']);
        User::factory()->create(['name' => '=HYPERLINK("x")', 'member_no' => 'M-1', 'branch_id' => $ktm->id]);
        User::factory()->create(['name' => 'Other Branch', 'member_no' => 'M-2', 'branch_id' => $pkr->id]);

        $this->as('branch-chairperson', $ktm);
        $csv = $this->get('/api/v1/admin/members/export')->assertOk()->streamedContent();
        $this->assertStringContainsString("'=HYPERLINK", $csv);
        $this->assertStringNotContainsString('Other Branch', $csv);

        $this->as('treasurer');
        $this->get('/api/v1/admin/members/export')->assertForbidden();
    }

    public function test_verify_shows_only_card_details(): void
    {
        $u = User::factory()->create(['name' => 'Ram', 'member_no' => 'M-7', 'status' => 'active', 'membership_expires_at' => today()->addYear(), 'phone' => '9800000000']);

        $res = $this->getJson('/api/v1/verify/M-7')->assertOk()->assertJsonPath('data.state', 'valid');
        $this->assertArrayNotHasKey('phone', $res->json('data'));
        $this->assertArrayNotHasKey('email', $res->json('data'));

        $u->forceFill(['membership_expires_at' => today()->subDay()])->save();
        $this->getJson('/api/v1/verify/M-7')->assertJsonPath('data.state', 'expired');
        $this->getJson('/api/v1/verify/NOPE')->assertJsonPath('data.found', false);
    }
}
