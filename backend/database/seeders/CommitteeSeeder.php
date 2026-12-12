<?php

namespace Database\Seeders;

use App\Models\Committee;
use Illuminate\Database\Seeder;

/** Sample provincial, district and local committees for development. Replace with real data through the admin API. */
class CommitteeSeeder extends Seeder
{
    public function run(): void
    {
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

    private function make(string $level, string $name, string $province, ?string $district, ?string $type): void
    {
        $c = Committee::updateOrCreate(['level' => $level, 'name' => $name], [
            'province' => $province, 'district' => $district, 'type' => $type, 'term' => '2081 - 2085 BS',
        ]);
        $c->posts()->updateOrCreate(['position' => 'chairperson'], ['name' => 'Sample Chairperson']);
        $c->posts()->updateOrCreate(['position' => 'secretary'], ['name' => 'Sample Secretary']);
    }
}
