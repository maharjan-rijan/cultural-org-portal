<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\MemberPosition;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AboutStatsTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_counts_members_with_executives_once_and_districts_from_the_database(): void
    {
        $this->seed(RoleSeeder::class);
        Branch::create(['name' => 'Kathmandu Branch', 'province' => 'Bagmati', 'district' => 'Kathmandu']);
        Branch::create(['name' => 'Pokhara Branch', 'province' => 'Gandaki', 'district' => 'Kaski']);

        User::factory()->create(['member_no' => 'M-1', 'district' => 'kathmandu']);          // member, district already known
        User::factory()->create(['member_no' => 'M-2', 'district' => 'Bhaktapur']);          // member, new district
        User::factory()->create(['member_no' => null, 'district' => 'Dhading']);             // not a member: not counted
        User::factory()->create(['member_no' => 'M-3', 'status' => 'suspended']);            // not active: not counted
        $executive = User::factory()->create(['member_no' => null, 'district' => 'Lalitpur']);
        $admin = User::factory()->create();
        MemberPosition::assign($executive->id, 'executive', null, $admin->id);
        MemberPosition::assign($executive->id, 'executive', null, $admin->id);                     // appointed twice: still one person

        $this->getJson('/api/v1/about/stats')->assertOk()
            ->assertJsonPath('data.members', 3)
            ->assertJsonPath('data.districts', 4);   // Kathmandu, Kaski, Bhaktapur, Lalitpur
    }
}
