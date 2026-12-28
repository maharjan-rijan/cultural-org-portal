<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\MemberPosition;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Demo people for the public member pages: organizers, office managers, advisors and executive members in every branch,
 * each with a demo profile picture. Also gives a demo picture to the demo office accounts (chairperson, secretary...)
 * so the committee pages are not empty. Safe to run again. Development only (password Password@123).
 *
 * The pictures are small SVG drawings (a person on a coloured background) written to storage/app/public/avatars/demo,
 * so no download or image library is needed. Run `php artisan storage:link` once so the browser can open them.
 */
class MemberDirectorySeeder extends Seeder
{
    /** How many people of each position every branch gets. */
    private const PER_BRANCH = ['organizer' => 2, 'office-manager' => 1, 'advisor' => 2, 'executive' => 3];

    private const OCCUPATIONS = ['Teacher', 'Businessperson', 'Artist', 'Engineer', 'Musician', 'Retired', 'Social worker', 'Writer'];

    private ?int $appointer = null;

    public function run(): void
    {
        $branches = Branch::orderBy('id')->get();
        // member_positions.appointed_by cannot be empty: the demo admin appoints everybody.
        $this->appointer = User::where('email', 'admin@example.org')->value('id') ?? User::orderBy('id')->value('id');
        $n = 0; // walks through PEOPLE so every person is different

        foreach ($branches as $branch) {
            foreach (self::PER_BRANCH as $position => $count) {
                for ($i = 0; $i < $count; $i++, $n++) {
                    [$first, $last, $gender] = DemoPortraits::PEOPLE[$n % count(DemoPortraits::PEOPLE)];
                    $this->person($first, $last, $gender, $n, $branch, $position);
                }
            }
        }

        // Everyone else (demo office accounts, demo member, ordinary members) gets a picture too.
        User::whereNull('avatar_path')->where('email', '!=', 'unverified@example.org')->orderBy('id')->get()
            ->each(fn (User $u, int $i) => $u->forceFill(['avatar_path' => DemoPortraits::picture($u->email, $u->name, $u->gender ?: ($i % 3 === 0 ? 'female' : 'male'), $i)])->save());
    }

    private function person(string $first, string $last, string $gender, int $n, Branch $branch, string $position): void
    {
        $user = DemoPortraits::user($first, $last, $gender, $n, $branch->id, [
            'occupation' => self::OCCUPATIONS[$n % count(self::OCCUPATIONS)],
            'province' => $branch->province, 'district' => $branch->district,
        ]);
        $user->syncRoles(['member']);
        $user->issueMembership();

        // One current position: keep it if it already is this one, otherwise replace.
        if (MemberPosition::currentFor($user->id)?->position !== $position) {
            MemberPosition::assign($user->id, $position, $branch->id, $this->appointer);
        }
    }
}
