<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * Run order matters: each seeder only uses what the ones above it created.
 *
 *   php artisan db:seed                         everything (demo data only outside production)
 *   php artisan db:seed --class=RoleSeeder      any single seeder; all of them can be run again safely
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Real data, safe everywhere. Production never gets demo users or sample content.
        $this->call([
            RoleSeeder::class,            // charter roles
            BranchSeeder::class,          // branches (province, district)
        ]);

        if (app()->isProduction()) {
            return;
        }

        // 2. Demo people (development only).
        $this->call([
            DemoUserSeeder::class,        // one account per charter role + ordinary members
            MemberDirectorySeeder::class, // organizers, office managers, advisors, executive members per branch, with demo pictures
        ]);

        // 3. Demo records that need those people.
        $this->call([
            CommitteeSeeder::class,       // provincial, district, local committees
            ApplicationSeeder::class,     // membership applications, a nomination
            ExecutiveApplicationSeeder::class,
            ContentSeeder::class,         // culture pages, news, gallery albums in every status
            PrivacyPolicySeeder::class,   // sample privacy policy (never overwrites an edited one)
        ]);
    }
}
