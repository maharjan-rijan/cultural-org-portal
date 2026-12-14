<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([RoleSeeder::class, BranchSeeder::class]); // real data, safe everywhere (roles, branches). Production never gets demo users or sample content.

        if (! app()->isProduction()) {
            $this->call([
                DemoUserSeeder::class,        // one account per charter role
                ApplicationSeeder::class,     // membership applications, a nomination, an executive in office
                ExecutiveApplicationSeeder::class,
                CommitteeSeeder::class,       // provincial, district, local committees
                ContentSeeder::class,         // culture pages, news, gallery albums in every status
            ]);
        }
    }
}
