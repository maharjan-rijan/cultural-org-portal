<?php

namespace Tests\Feature;

use App\Models\CommitteePost;
use Database\Seeders\BranchSeeder;
use Database\Seeders\CommitteeSeeder;
use Database\Seeders\DemoUserSeeder;
use Database\Seeders\MemberDirectorySeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CommitteeSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_committee_pages_show_real_people_with_pictures_and_seeding_twice_adds_no_copies(): void
    {
        Storage::fake('public');
        $this->seed([RoleSeeder::class, BranchSeeder::class, DemoUserSeeder::class, MemberDirectorySeeder::class, CommitteeSeeder::class]);
        $this->seed(CommitteeSeeder::class);

        // Central: office bearers and executive members, from the users who hold those roles.
        $groups = collect($this->getJson('/api/v1/committee/central')->assertOk()->json('data.groups'))->keyBy('key');
        $this->assertCount(5, $groups['office-bearers']['members']);
        $this->assertCount(7, $groups['executive-members']['members']); // the demo executive + six added
        foreach ($groups->flatMap(fn ($g) => $g['members']) as $m) {
            $this->assertNotEmpty($m['photo'], $m['name']);
            $this->assertStringNotContainsString('Demo', $m['name']);
        }

        // Provincial, district and local: a chairperson and a secretary, linked to accounts.
        foreach (['provincial' => 7, 'district' => 6, 'local' => 5] as $level => $count) {
            $units = $this->getJson("/api/v1/committee/{$level}")->assertOk()->json('data');
            $this->assertCount($count, $units);
            foreach ($units as $u) {
                $this->assertNotEmpty($u['chairperson']['photo'], $u['name']);
                $this->assertNotEmpty($u['secretary']['photo'], $u['name']);
            }
        }
        $this->assertSame(36, CommitteePost::whereNotNull('user_id')->count()); // (7 + 6 + 5) committees x 2 posts
    }
}
