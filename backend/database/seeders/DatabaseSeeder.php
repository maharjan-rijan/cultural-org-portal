<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([RoleSeeder::class, BranchSeeder::class]); // real data, safe everywhere

        if (! app()->isProduction()) {
            $this->call([DemoUserSeeder::class, ApplicationSeeder::class, CommitteeSeeder::class]);
        }
    }
}
