<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\ContentItem;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Sample Culture pages, News posts and Gallery albums, in every status, so the dashboard and the public
 * pages are not empty. Central items are written by the secretary (an editor); branch items by that
 * branch's secretary. Pictures are not seeded (upload them from the dashboard). Development only.
 */
class ContentSeeder extends Seeder
{
    public function run(): void
    {
        $central = User::where('email', 'secretary@example.org')->value('id');
        $ktm = Branch::where('name', 'Kathmandu Branch')->first();
        $pkr = Branch::where('name', 'Pokhara Branch')->first();
        $ktmWriter = User::where('email', 'branchsecretary@example.org')->value('id');
        $pkrWriter = User::where('email', 'branchsecretary2@example.org')->value('id');

        // type, title, category, date, summary, body, status, branch, writer
        $rows = [
            ['news', 'Annual general meeting announced', 'Notice', '2026-12-01', 'The general convention will be held in Falgun.', "All branches are asked to send delegates.\n\nThe agenda will be shared two weeks before the meeting.", 'published', null, $central],
            ['news', 'New language class term opens', 'Language', '2026-11-20', 'Weekend classes for children and adults.', "Registration is open at every branch.\n\nBring a photo and a copy of your membership card.", 'published', null, $central],
            ['news', 'Heritage walk report', 'Events', '2026-10-26', 'Sixty members joined the walk.', "Thank you to every volunteer.\n\nPhotos will be added to the gallery.", 'published', $ktm?->id, $ktmWriter],
            ['news', 'Budget statement for the year', 'Reports', '2026-12-10', 'Waiting for the chairperson to approve.', "The treasurer's summary is attached to the minutes.", 'review', null, $central],
            ['news', 'Draft: scholarship call', 'Notice', '2026-12-12', null, 'Details to be added.', 'draft', $pkr?->id, $pkrWriter],

            ['culture', 'Indra Jatra', 'Festival', null, 'The festival of the living goddess and the rain god, held in Kathmandu each autumn.', null, 'published', null, $central],
            ['culture', 'Mha Puja', 'Festival', null, 'The ritual of worshipping the self, held on the night of Tihar.', null, 'published', null, $central],
            ['culture', 'Traditional music and instruments', 'Heritage', null, 'An introduction to the drums and wind instruments of our community.', null, 'review', null, $central],

            ['gallery', 'Annual festival 2026', null, '2026-10-15', 'Highlights of the three-day festival.', null, 'published', null, $central],
            ['gallery', 'Kathmandu branch picnic', null, '2026-11-02', 'A day out for members and families.', null, 'published', $ktm?->id, $ktmWriter],
            ['gallery', 'Language class graduation', null, '2026-12-05', 'Waiting for approval.', null, 'review', $pkr?->id, $pkrWriter],
        ];

        foreach ($rows as [$type, $title, $category, $date, $summary, $body, $status, $branchId, $writer]) {
            ContentItem::updateOrCreate(
                ['type' => $type, 'title' => $title],
                ['slug' => ContentItem::where('type', $type)->where('title', $title)->value('slug') ?? ContentItem::makeSlug($title),
                    'category' => $category, 'item_date' => $date, 'summary' => $summary, 'body' => $body,
                    'status' => $status, 'branch_id' => $branchId, 'created_by' => $writer],
            );
        }
    }
}
