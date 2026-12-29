<?php

namespace Tests\Feature;

use App\Models\ContentItem;
use App\Models\MemberPosition;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ImagesPrivacyDownloadsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
        Storage::fake('public');
    }

    private function as(string $role): User
    {
        $u = User::factory()->create();
        $u->assignRole($role);
        Sanctum::actingAs($u);

        return $u;
    }

    public function test_a_new_position_replaces_the_old_one(): void
    {
        $u = User::factory()->create(['member_no' => 'M-1', 'status' => 'active']);
        MemberPosition::assign($u->id, 'advisor', null, null);
        MemberPosition::assign($u->id, 'organizer', null, null);

        $this->assertSame(1, MemberPosition::active()->where('user_id', $u->id)->count());
        $this->assertSame('organizer', MemberPosition::currentFor($u->id)->position);
        $this->assertSame(2, MemberPosition::where('user_id', $u->id)->count()); // the old one stays in history
    }

    public function test_news_and_gallery_take_many_pictures_and_pictures_can_be_removed(): void
    {
        $this->as('secretary');
        $res = $this->post('/api/v1/admin/content/gallery', [
            'title' => 'Festival', 'date' => '2026-12-01', 'status' => 'draft',
            'images' => [UploadedFile::fake()->image('a.jpg'), UploadedFile::fake()->image('b.jpg')],
        ], ['Accept' => 'application/json'])->assertCreated();
        $this->assertCount(2, $res->json('data.images') ?? $res->json('images'));

        $item = ContentItem::first();
        $first = $item->images()->first();
        $this->post("/api/v1/admin/content/gallery/{$item->id}", [
            '_method' => 'PUT', 'title' => 'Festival', 'date' => '2026-12-01', 'status' => 'draft', 'remove_images' => [$first->id],
        ], ['Accept' => 'application/json'])->assertOk();
        $this->assertSame(1, $item->images()->count());
        Storage::disk('public')->assertMissing($first->path);
    }

    public function test_about_pictures_can_be_uploaded_or_picked_from_the_gallery_by_the_super_admin_only(): void
    {
        $this->as('admin');
        $this->getJson('/api/v1/admin/about/images')->assertForbidden();

        $this->as('super-admin');
        $this->post('/api/v1/admin/about/images', ['images' => [UploadedFile::fake()->image('x.jpg')]], ['Accept' => 'application/json'])->assertCreated();

        ContentItem::create(['type' => 'gallery', 'title' => 'Album', 'slug' => 'album', 'status' => 'published', 'image_path' => 'content/cover.jpg']);
        $this->post('/api/v1/admin/about/images', ['gallery_paths' => ['content/cover.jpg']], ['Accept' => 'application/json'])->assertCreated();
        $this->post('/api/v1/admin/about/images', ['gallery_paths' => ['content/other.jpg']], ['Accept' => 'application/json'])->assertStatus(422);
        $this->post('/api/v1/admin/about/images', [], ['Accept' => 'application/json'])->assertStatus(422);   // one picture is required

        // The About page has a single Community photo: the newest choice replaced the upload.
        $this->getJson('/api/v1/about/images')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.from_gallery', true);
    }

    public function test_privacy_policy_is_public_and_only_admin_and_super_admin_edit_it(): void
    {
        $this->getJson('/api/v1/privacy')->assertOk()->assertJsonPath('data.title', 'Privacy policy');

        $this->as('secretary');
        $this->putJson('/api/v1/admin/privacy', ['title' => 'P', 'body' => 'x'])->assertForbidden();

        foreach (['admin', 'super-admin'] as $role) {
            $this->as($role);
            $this->putJson('/api/v1/admin/privacy', ['title' => 'Our policy', 'body' => "Line one.\n\nLine two."])->assertOk();
        }
        $this->getJson('/api/v1/privacy')->assertJsonPath('data.title', 'Our policy');
    }

    public function test_only_the_central_secretary_uploads_and_deletes_pdf_forms_and_anyone_downloads_them(): void
    {
        $this->as('branch-secretary');
        $this->getJson('/api/v1/admin/downloads')->assertForbidden();

        $this->as('secretary');
        $pdf = UploadedFile::fake()->create('form.pdf', 100, 'application/pdf');
        $id = $this->post('/api/v1/admin/downloads', ['title' => 'Membership form', 'category' => 'Forms', 'file' => $pdf], ['Accept' => 'application/json'])
            ->assertCreated()->json('data.id');
        $this->post('/api/v1/admin/downloads', ['title' => 'Bad', 'category' => 'Forms', 'file' => UploadedFile::fake()->create('x.exe', 10)], ['Accept' => 'application/json'])->assertStatus(422);

        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/downloads')->assertOk()->assertJsonPath('data.0.title', 'Membership form');
        $this->get("/api/v1/downloads/{$id}/file")->assertOk();
        // Preview: ?inline=1 shows the PDF in the browser; without it the file is a download.
        $this->get("/api/v1/downloads/{$id}/file?inline=1")->assertOk()->assertHeader('Content-Type', 'application/pdf');
        $this->assertStringStartsWith('inline', $this->get("/api/v1/downloads/{$id}/file?inline=1")->headers->get('Content-Disposition'));
        $this->assertStringStartsWith('attachment', $this->get("/api/v1/downloads/{$id}/file")->headers->get('Content-Disposition'));

        $this->as('secretary');
        $this->deleteJson("/api/v1/admin/downloads/{$id}")->assertOk();
        $this->getJson('/api/v1/downloads')->assertJsonCount(0, 'data');
    }
}
