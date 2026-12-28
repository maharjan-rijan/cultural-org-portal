<?php

namespace Database\Seeders;

use App\Models\Committee;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Demo people for the Committee pages (development only), all read from the database by the website:
 *   Central committee   chairperson, vice-chairperson, general secretary, secretary, treasurer (the demo accounts,
 *                       given proper names) and six executive members, each with a picture.
 *   Provincial, district and local committees   a chairperson and a secretary per committee, each a real account
 *                       linked to the committee post, with a picture.
 * Run it after DemoUserSeeder. It can be run again without making copies.
 */
class CommitteeSeeder extends Seeder
{
    private int $n = 100; // keeps these people different from MemberDirectorySeeder's

    public function run(): void
    {
        $this->central();

        $provinces = ['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim'];
        $districts = [['Kathmandu', 'Bagmati'], ['Lalitpur', 'Bagmati'], ['Bhaktapur', 'Bagmati'], ['Kaski', 'Gandaki'], ['Rupandehi', 'Lumbini'], ['Morang', 'Koshi']];
        $locals = [['Kathmandu', 'Metropolitan', 'Kathmandu', 'Bagmati'], ['Pokhara', 'Metropolitan', 'Kaski', 'Gandaki'], ['Butwal', 'Sub-metropolitan', 'Rupandehi', 'Lumbini'],
            ['Bhaktapur', 'Municipality', 'Bhaktapur', 'Bagmati'], ['Kirtipur', 'Municipality', 'Kathmandu', 'Bagmati']];

        foreach ($provinces as $p) {
            $this->make('provincial', "$p Provincial Committee", $p, null, null);
        }
        foreach ($districts as [$d, $p]) {
            $this->make('district', "$d District Committee", $p, $d, null);
        }
        foreach ($locals as [$n, $type, $d, $p]) {
            $this->make('local', "$n ".($type === 'Municipality' ? 'Municipality' : ($type === 'Metropolitan' ? 'Metropolitan City' : 'Sub-metropolitan City')).' Committee', $p, $d, $type);
        }
    }

    /** The demo office accounts get real-looking names, and six executive members are added. */
    private function central(): void
    {
        $names = [
            'chairperson@example.org' => 'Ratna Bahadur Shakya',
            'vicechairperson@example.org' => 'Sabita Maharjan',
            'generalsecretary@example.org' => 'Prem Kumar Shrestha',
            'secretary@example.org' => 'Anita Tuladhar',
            'treasurer@example.org' => 'Surendra Dangol',
        ];
        foreach ($names as $email => $name) {
            User::where('email', $email)->where('name', 'like', 'Demo %')->update(['name' => $name]); // never touches a name someone already edited
        }

        $execs = [['Binita', 'Joshi', 'female'], ['Kishor', 'Bajracharya', 'male'], ['Rekha', 'Amatya', 'female'],
            ['Bishnu', 'Maharjan', 'male'], ['Sarala', 'Pradhan', 'female'], ['Mohan', 'Tamrakar', 'male']];
        foreach ($execs as $i => [$first, $last, $gender]) {
            $u = DemoPortraits::user($first, $last, $gender, 200 + $i, null, ['province' => 'Bagmati', 'district' => 'Kathmandu']);
            $u->syncRoles(['executive-member']);
            $u->issueMembership();
        }
    }

    private function make(string $level, string $name, string $province, ?string $district, ?string $type): void
    {
        $c = Committee::updateOrCreate(['level' => $level, 'name' => $name], [
            'province' => $province, 'district' => $district, 'type' => $type, 'term' => '2081 - 2085 BS',
        ]);

        foreach (['chairperson', 'secretary'] as $position) {
            $post = $c->posts()->where('position', $position)->first();
            $person = $post?->user ?? $this->person($province, $district);
            $c->posts()->updateOrCreate(['position' => $position], ['user_id' => $person->id, 'name' => null]);
        }
    }

    private function person(string $province, ?string $district): User
    {
        [$first, $last, $gender] = DemoPortraits::PEOPLE[$this->n % count(DemoPortraits::PEOPLE)];
        $u = DemoPortraits::user($first, $last, $gender, $this->n++, null, ['province' => $province, 'district' => $district]);
        $u->syncRoles(['member']);
        $u->issueMembership();

        return $u;
    }
}
