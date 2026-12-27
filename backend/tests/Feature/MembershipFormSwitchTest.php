<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\MembershipForm;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MembershipFormSwitchTest extends TestCase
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

    public function test_the_form_is_open_by_default_and_the_chairperson_can_close_and_reopen_it(): void
    {
        $this->getJson('/api/v1/membership/form-status')->assertOk()->assertJsonPath('data.is_open', true);

        $this->as('chairperson');
        $this->putJson('/api/v1/admin/membership-form', ['open' => false, 'message' => 'Back in Baisakh.'])->assertOk()->assertJsonPath('data.is_open', false);

        $this->getJson('/api/v1/membership/form-status')->assertJsonPath('data.is_open', false)->assertJsonPath('data.message', 'Back in Baisakh.');
        // A closed form refuses applications, whatever is sent.
        $this->postJson('/api/v1/membership/applications', [])->assertForbidden()->assertJsonPath('code', 'form_closed');

        $this->putJson('/api/v1/admin/membership-form', ['open' => true])->assertOk();
        $this->postJson('/api/v1/membership/applications', [])->assertUnprocessable(); // open again: it reaches validation
    }

    public function test_opening_and_closing_dates_are_followed(): void
    {
        MembershipForm::save(['open' => true, 'opens_at' => now()->addDay()->toIso8601String(), 'closes_at' => null, 'message' => null], null);
        $this->assertFalse(MembershipForm::isOpen());   // not opened yet

        MembershipForm::save(['open' => true, 'opens_at' => now()->subDay()->toIso8601String(), 'closes_at' => now()->addDay()->toIso8601String(), 'message' => null], null);
        $this->assertTrue(MembershipForm::isOpen());

        MembershipForm::save(['open' => true, 'opens_at' => null, 'closes_at' => now()->subMinute()->toIso8601String(), 'message' => null], null);
        $this->assertFalse(MembershipForm::isOpen());   // closing date passed

        MembershipForm::save(['open' => false, 'opens_at' => null, 'closes_at' => null, 'message' => null], null);
        $this->assertFalse(MembershipForm::isOpen());   // switched off by hand
    }

    public function test_only_the_chairperson_and_super_admin_may_change_it(): void
    {
        $this->as('secretary');
        $this->putJson('/api/v1/admin/membership-form', ['open' => false])->assertForbidden();
        $this->as('super-admin');
        $this->putJson('/api/v1/admin/membership-form', ['open' => false])->assertOk();
    }
}
