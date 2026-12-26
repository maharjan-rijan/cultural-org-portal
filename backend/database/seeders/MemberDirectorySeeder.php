<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\MemberPosition;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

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
    /** [first name, surname, gender] */
    private const PEOPLE = [
        ['Sunita', 'Shakya', 'female'],
        ['Anil', 'Maharjan', 'male'],
        ['Rojina', 'Bajracharya', 'female'],
        ['Prakash', 'Tamrakar', 'male'],
        ['Menuka', 'Shrestha', 'female'],
        ['Bikash', 'Joshi', 'male'],
        ['Sabina', 'Dangol', 'female'],
        ['Rajesh', 'Awale', 'male'],
        ['Kabita', 'Manandhar', 'female'],
        ['Suman', 'Kansakar', 'male'],
        ['Nirmala', 'Amatya', 'female'],
        ['Deepak', 'Pradhan', 'male'],
        ['Sarita', 'Rajbhandari', 'female'],
        ['Binod', 'Sthapit', 'male'],
        ['Anjana', 'Napit', 'female'],
        ['Ramesh', 'Chitrakar', 'male'],
        ['Puja', 'Tuladhar', 'female'],
        ['Santosh', 'Koju', 'male'],
        ['Laxmi', 'Duwal', 'female'],
        ['Kiran', 'Bhomi', 'male'],
        ['Mina', 'Ranjitkar', 'female'],
        ['Naresh', 'Singh', 'male'],
        ['Ashmita', 'Lawoju', 'female'],
        ['Rabin', 'Prajapati', 'male'],
        ['Samjhana', 'Karmacharya', 'female'],
        ['Umesh', 'Vaidya', 'male'],
        ['Pratima', 'Sayami', 'female'],
        ['Hari', 'Dhaubhadel', 'male'],
        ['Gita', 'Maskey', 'female'],
        ['Roshan', 'Bhandari', 'male'],
        ['Bimala', 'Khadgi', 'female'],
        ['Dinesh', 'Silpakar', 'male'],
        ['Rama', 'Joshi', 'female'],
        ['Sagar', 'Munankarmi', 'male'],
        ['Pooja', 'Gwachha', 'female'],
        ['Nabin', 'Shahi', 'male'],
        ['Ritu', 'Kayastha', 'female'],
        ['Manoj', 'Sakya', 'male'],
        ['Asha', 'Sherchan', 'female'],
        ['Krishna', 'Maharjan', 'male'],
    ];

    /** How many people of each position every branch gets. */
    private const PER_BRANCH = ['organizer' => 2, 'office-manager' => 1, 'advisor' => 2, 'executive' => 3];

    private const OCCUPATIONS = ['Teacher', 'Businessperson', 'Artist', 'Engineer', 'Musician', 'Retired', 'Social worker', 'Writer'];
    private const COLORS = ['#c0392b', '#2e86c1', '#1e8449', '#7d3c98', '#d68910', '#117a65', '#a04000', '#2c3e50'];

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
                    [$first, $last, $gender] = self::PEOPLE[$n % count(self::PEOPLE)];
                    $this->person($first, $last, $gender, $n, $branch, $position);
                }
            }
        }

        // Everyone else (demo office accounts, demo member, ordinary members) gets a picture too.
        User::whereNull('avatar_path')->where('email', '!=', 'unverified@example.org')->orderBy('id')->get()
            ->each(fn(User $u, int $i) => $u->forceFill(['avatar_path' => $this->picture($u->email, $u->name, $u->gender ?: ($i % 3 === 0 ? 'female' : 'male'), $i)])->save());
    }

    private function person(string $first, string $last, string $gender, int $n, Branch $branch, string $position): void
    {
        $slug = Str::slug("{$first}-{$last}-{$branch->id}-{$n}");
        $email = "{$slug}@example.org";

        $user = User::updateOrCreate(['email' => $email], [
            'name' => "$first $last",
            'phone' => '98' . str_pad((string) (10000000 + $n * 37), 8, '0', STR_PAD_LEFT),
            'password' => 'Password@123',
            'status' => 'active',
            'email_verified_at' => now(),
            'gender' => $gender,
            'occupation' => self::OCCUPATIONS[$n % count(self::OCCUPATIONS)],
            'date_of_birth' => today()->subYears(28 + ($n % 30))->subDays($n * 11 % 300),
            'province' => $branch->province,
            'district' => $branch->district,
            'preferred_language' => $n % 2 ? 'ne' : 'en',
        ]);
        $user->forceFill([
            'branch_id' => $branch->id,
            'member_no' => 'GM-' . str_pad((string) $user->id, 4, '0', STR_PAD_LEFT),
            'member_since' => today()->subMonths(6),
            'membership_expires_at' => today()->subMonths(6)->addYear(),
            'avatar_path' => $this->picture($slug, "$first $last", $gender, $n),
        ])->save();
        $user->syncRoles(['member']);
        $user->issueMembership();

        // One current position: keep it if it already is this one, otherwise replace.
        if (MemberPosition::currentFor($user->id)?->position !== $position) {
            MemberPosition::assign($user->id, $position, $branch->id, $this->appointer);
        }
    }

    /** Writes a demo picture and returns its path on the public disk. */
    private function picture(string $key, string $name, string $gender, int $seed): string
    {
        $path = 'avatars/demo/' . Str::slug($key) . '.svg';
        $bg = self::COLORS[$seed % count(self::COLORS)];
        $skin = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524'][$seed % 4];
        $hair = strtolower($gender) === 'female'
            ? '<path d="M70 118c-8-48 14-68 50-68s58 20 50 68c-6-26-22-40-50-40s-44 14-50 40z" fill="#1c1c1c"/><rect x="62" y="108" width="14" height="74" rx="7" fill="#1c1c1c"/><rect x="164" y="108" width="14" height="74" rx="7" fill="#1c1c1c"/>'
            : '<path d="M78 112c-4-40 16-58 42-58s46 18 42 58c-6-20-20-30-42-30s-36 10-42 30z" fill="#1c1c1c"/>';
        $label = e($name);
        $svg = <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300" width="240" height="300" role="img" aria-label="{$label}">
  <rect width="240" height="300" fill="{$bg}"/>
  <rect width="240" height="300" fill="#fff" opacity="0.12"/>
  <path d="M20 300c0-62 44-92 100-92s100 30 100 92z" fill="#34495e"/>
  <path d="M96 208l24 34 24-34z" fill="#fff"/>
  <rect x="104" y="150" width="32" height="40" rx="12" fill="{$skin}"/>
  <ellipse cx="120" cy="116" rx="46" ry="54" fill="{$skin}"/>
  {$hair}
  <circle cx="104" cy="118" r="4" fill="#222"/><circle cx="136" cy="118" r="4" fill="#222"/>
  <path d="M106 142q14 12 28 0" fill="none" stroke="#7b241c" stroke-width="4" stroke-linecap="round"/>
</svg>
SVG;
        Storage::disk('public')->put($path, $svg);

        return $path;
    }
}
