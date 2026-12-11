<?php

namespace Database\Seeders;

use App\Models\Branch;
use Illuminate\Database\Seeder;

class BranchSeeder extends Seeder
{
    public function run(): void
    {
        $branches = [
            ['Kathmandu Branch', 'Bagmati', 'Kathmandu'],
            ['Lalitpur Branch', 'Bagmati', 'Lalitpur'],
            ['Bhaktapur Branch', 'Bagmati', 'Bhaktapur'],
            ['Pokhara Branch', 'Gandaki', 'Kaski'],
            ['Biratnagar Branch', 'Koshi', 'Morang'],
            ['Birgunj Branch', 'Madhesh', 'Parsa'],
            ['Butwal Branch', 'Lumbini', 'Rupandehi'],
            ['Dhangadhi Branch', 'Sudurpashchim', 'Kailali'],
        ];

        foreach ($branches as [$name, $province, $district]) {
            Branch::updateOrCreate(['name' => $name], ['province' => $province, 'district' => $district]);
        }
    }
}
