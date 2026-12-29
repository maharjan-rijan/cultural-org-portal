<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DateRulesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function as(string $role): void
    {
        $u = User::factory()->create();
        $u->assignRole($role);
        Sanctum::actingAs($u);
    }

    public function test_applicants_must_be_at_least_18(): void
    {
        $branch = Branch::create(['name' => 'Kathmandu Branch', 'province' => 'Bagmati', 'district' => 'Kathmandu']);
        $base = ['name' => 'Sita Rai', 'email' => 'sita@example.com', 'phone' => '9841234567', 'province' => 'Bagmati', 'branch_id' => $branch->id, 'address' => 'Kathmandu'];

        $this->postJson('/api/v1/membership/applications', $base + ['date_of_birth' => now()->subYears(17)->toDateString()])->assertJsonValidationErrors('date_of_birth');
        $this->postJson('/api/v1/membership/applications', $base + ['date_of_birth' => now()->addDay()->toDateString()])->assertJsonValidationErrors('date_of_birth');
        $this->postJson('/api/v1/membership/applications', $base + ['date_of_birth' => now()->subYears(18)->toDateString()])->assertJsonMissingValidationErrors('date_of_birth');
    }

    public function test_news_cannot_be_dated_in_the_past_but_today_and_later_are_fine(): void
    {
        $this->as('super-admin');
        $post = fn (string $date) => $this->postJson('/api/v1/admin/content/news', ['title' => 'Notice', 'category' => 'Notice', 'date' => $date, 'status' => 'draft']);

        $post(now()->subDay()->toDateString())->assertJsonValidationErrors('date');
        $post(now()->toDateString())->assertCreated();
        $post(now()->addMonth()->toDateString())->assertCreated();
    }

    public function test_the_membership_form_must_stay_scheduled_for_at_least_365_days(): void
    {
        $this->as('chairperson');
        $opens = now()->addDay();

        $this->putJson('/api/v1/admin/membership-form', ['open' => true, 'opens_at' => $opens->toIso8601String(), 'closes_at' => $opens->copy()->addDays(100)->toIso8601String()])
            ->assertJsonValidationErrors('closes_at');
        $this->putJson('/api/v1/admin/membership-form', ['open' => true, 'opens_at' => $opens->toIso8601String(), 'closes_at' => $opens->copy()->addDays(365)->toIso8601String()])
            ->assertOk();
    }
}
