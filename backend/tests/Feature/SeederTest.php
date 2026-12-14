<?php

namespace Tests\Feature;

use App\Models\ContentItem;
use App\Models\ExecutiveApplication;
use App\Models\User;
use App\Support\Permissions;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_full_seed_gives_every_charter_role_a_demo_account_and_sample_content(): void
    {
        $this->seed(DatabaseSeeder::class);

        foreach (Permissions::ROLES as $role) {
            $this->assertGreaterThan(0, User::role($role)->count(), "no demo user for $role");
        }
        $this->assertSame(0, \Spatie\Permission\Models\Role::whereIn('name', ['content-editor', 'reviewer', 'event-manager'])->count());

        foreach (['culture', 'news', 'gallery'] as $type) {
            $this->assertGreaterThan(0, ContentItem::where('type', $type)->where('status', 'published')->count());
        }
        $this->assertGreaterThan(0, ContentItem::where('status', 'review')->count());
        $this->assertSame(2, ExecutiveApplication::count());
    }

    public function test_seeding_twice_does_not_duplicate_content_or_applications(): void
    {
        $this->seed(DatabaseSeeder::class);
        $items = ContentItem::count();
        $this->seed(\Database\Seeders\ContentSeeder::class);
        $this->seed(\Database\Seeders\ExecutiveApplicationSeeder::class);
        $this->assertSame($items, ContentItem::count());
        $this->assertSame(2, ExecutiveApplication::count());
    }
}
