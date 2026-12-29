<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\ContentItem;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ContentAndAboutTest extends TestCase
{
    use RefreshDatabase;

    private Branch $ktm;
    private Branch $pkr;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
        Storage::fake('public');
        $this->ktm = Branch::create(['name' => 'Kathmandu Branch', 'province' => 'Bagmati', 'district' => 'Kathmandu']);
        $this->pkr = Branch::create(['name' => 'Pokhara Branch', 'province' => 'Gandaki', 'district' => 'Kaski']);
    }

    private function as(string $role, ?Branch $branch = null): User
    {
        $u = User::factory()->create(['branch_id' => $branch?->id]);
        $u->assignRole($role);
        Sanctum::actingAs($u);

        return $u;
    }

    private function news(array $over = []): array
    {
        return ['title' => 'Annual report', 'category' => 'Reports', 'date' => '2026-12-01', 'body' => "First.\n\nSecond.", 'status' => 'review', ...$over];
    }

    public function test_only_roles_the_matrix_allows_may_open_the_content_screens(): void
    {
        foreach (['super-admin', 'admin', 'general-secretary', 'chairperson', 'vice-chairperson', 'secretary'] as $role) {
            $this->as($role);
            $this->getJson('/api/v1/admin/content/news')->assertOk();
        }
        foreach (['branch-secretary', 'branch-chairperson'] as $role) {
            $this->as($role, $this->ktm);
            $this->getJson('/api/v1/admin/content/news')->assertOk();
        }

        foreach (['treasurer', 'branch-treasurer', 'membership-officer', 'executive-member', 'member'] as $role) {
            $this->as($role, $this->ktm);
            $this->getJson('/api/v1/admin/content/news')->assertForbidden();
        }
    }

    public function test_a_news_post_is_created_with_a_picture_and_shows_on_the_public_api(): void
    {
        $this->as('super-admin');
        $res = $this->post('/api/v1/admin/content/news', $this->news(['status' => 'published', 'image' => UploadedFile::fake()->image('p.jpg')]), ['Accept' => 'application/json'])->assertCreated();
        $this->assertSame('annual-report', $res->json('data.slug'));
        $this->assertNotNull($res->json('data.image'));
        $this->assertCount(2, $res->json('data.paragraphs'));

        $this->postJson('/api/v1/admin/content/news', $this->news(['title' => 'Draft one', 'status' => 'draft']))->assertCreated();

        $this->getJson('/api/v1/content/news')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.title', 'Annual report');
        $this->getJson('/api/v1/content/news/annual-report')->assertOk();
        $this->getJson('/api/v1/content/news/draft-one')->assertNotFound();
    }

    public function test_validation_and_unknown_type(): void
    {
        $this->as('secretary');
        $this->postJson('/api/v1/admin/content/news', ['title' => '', 'status' => 'wrong'])->assertUnprocessable();
        $this->postJson('/api/v1/admin/content/blog', $this->news())->assertNotFound();
        $this->postJson('/api/v1/admin/content/culture', ['title' => 'Indra Jatra', 'category' => 'Festival', 'status' => 'review'])->assertCreated(); // date is optional for culture
    }

    public function test_a_branch_secretary_only_sees_and_changes_what_their_branch_wrote(): void
    {
        $central = $this->as('secretary');
        $mine = ContentItem::create(['type' => 'news', 'title' => 'Central', 'slug' => 'central', 'status' => 'review', 'created_by' => $central->id]);

        $ktm = $this->as('branch-secretary', $this->ktm);
        $res = $this->postJson('/api/v1/admin/content/news', $this->news())->assertCreated();
        $this->assertSame('Kathmandu Branch', $res->json('data.branch'));
        $own = $res->json('data.id');

        $this->getJson('/api/v1/admin/content/news')->assertJsonCount(1, 'data');

        $this->putJson("/api/v1/admin/content/news/{$mine->id}", $this->news())->assertForbidden();
        $this->deleteJson("/api/v1/admin/content/news/{$mine->id}")->assertForbidden();

        $this->as('branch-secretary', $this->pkr);
        $this->putJson("/api/v1/admin/content/news/{$own}", $this->news())->assertForbidden();

        $ktm->refresh();
        Sanctum::actingAs($ktm);
        $this->putJson("/api/v1/admin/content/news/{$own}", $this->news(['title' => 'Changed']))->assertOk()->assertJsonPath('data.title', 'Changed');
        $this->deleteJson("/api/v1/admin/content/news/{$own}")->assertOk();

        $this->as('secretary');
        $this->getJson('/api/v1/admin/content/news')->assertJsonCount(1, 'data'); // the central one remains
    }

    public function test_a_branch_secretary_without_a_branch_cannot_create(): void
    {
        $this->as('branch-secretary');
        $this->postJson('/api/v1/admin/content/news', $this->news())->assertForbidden();
    }

    public function test_replacing_and_removing_the_picture_deletes_the_old_file(): void
    {
        $this->as('super-admin');
        $id = $this->post('/api/v1/admin/content/gallery', ['title' => 'Album', 'date' => '2026-10-01', 'status' => 'published', 'image' => UploadedFile::fake()->image('a.jpg')], ['Accept' => 'application/json'])->json('data.id');
        $old = ContentItem::find($id)->image_path;
        Storage::disk('public')->assertExists($old);

        $this->post("/api/v1/admin/content/gallery/{$id}", ['_method' => 'PUT', 'title' => 'Album', 'date' => '2026-10-01', 'status' => 'published', 'image' => UploadedFile::fake()->image('b.jpg')], ['Accept' => 'application/json'])->assertOk();
        Storage::disk('public')->assertMissing($old);

        $new = ContentItem::find($id)->image_path;
        $this->post("/api/v1/admin/content/gallery/{$id}", ['_method' => 'PUT', 'title' => 'Album', 'date' => '2026-10-01', 'status' => 'published', 'remove_image' => '1'], ['Accept' => 'application/json'])->assertOk();
        Storage::disk('public')->assertMissing($new);
        $this->assertNull(ContentItem::find($id)->image_path);
    }

    public function test_only_the_super_admin_edits_the_about_page_and_sections_cannot_be_added_or_removed(): void
    {
        foreach (['admin', 'chairperson', 'secretary', 'general-secretary', 'member'] as $role) {
            $this->as($role);
            $this->putJson('/api/v1/admin/about/cta', ['content' => ['title' => 'x']])->assertForbidden();
        }

        $this->as('super-admin');
        $this->putJson('/api/v1/admin/about/cta', ['content' => ['title' => 'Join <b>us</b><script>alert(1)</script>', 'text' => '<p onclick="x()">Hello</p>']])->assertOk()
            ->assertJsonPath('data.content.title', 'Join <b>us</b>')
            ->assertJsonPath('data.content.text', '<p>Hello</p>');   // rich text is kept, scripts and attributes are not
        $this->putJson('/api/v1/admin/about/cta', ['content' => ['title' => 'Second']])->assertOk();
        $this->assertDatabaseCount('about_sections', 1);

        $this->putJson('/api/v1/admin/about/brand-new', ['content' => ['a' => 'b']])->assertNotFound();
        $this->deleteJson('/api/v1/admin/about/cta')->assertStatus(405);

        $this->getJson('/api/v1/about')->assertOk()->assertJsonPath('data.cta.title', 'Second');
    }

    public function test_staff_cannot_apply_for_executive_membership(): void
    {
        $this->as('super-admin');
        $this->post('/api/v1/me/executive-application', ['position' => 'Executive Member'], ['Accept' => 'application/json'])->assertForbidden();
    }
}
