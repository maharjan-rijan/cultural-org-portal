<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/** Demo accounts for development. All use the password  Password@123 . Never run in production. */
class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        $accounts = [
            ['super-admin',        'Demo Super Admin',        'superadmin@example.org',  '9800000001'],
            ['admin',              'Demo Admin',              'admin@example.org',       '9800000002'],
            ['content-editor',     'Demo Content Editor',     'editor@example.org',      '9800000003'],
            ['reviewer',           'Demo Reviewer',           'reviewer@example.org',    '9800000004'],
            ['event-manager',      'Demo Event Manager',      'events@example.org',      '9800000005'],
            ['membership-officer', 'Demo Membership Officer', 'membership@example.org',  '9800000006'],
            ['finance-officer',    'Demo Finance Officer',    'finance@example.org',     '9800000007'],
            ['chapter-admin',      'Demo Branch Admin',       'branch@example.org',      '9800000008'],
            ['member',             'Demo Member',             'member@example.org',      '9800000009'],
        ];

        foreach ($accounts as [$role, $name, $email, $phone]) {
            $user = User::updateOrCreate(
                ['email' => $email],
                ['name' => $name, 'phone' => $phone, 'password' => 'Password@123', 'status' => 'active', 'email_verified_at' => now()],
            );
            $user->syncRoles([$role]);
        }

        // A few extra ordinary members, a suspended user and an unverified user for testing the error cases.
        User::factory()->count(20)->create()->each(fn(User $u) => $u->assignRole('member'));

        User::updateOrCreate(['email' => 'suspended@example.org'], ['name' => 'Demo Suspended', 'phone' => '9800000010', 'password' => 'Password@123', 'status' => 'suspended', 'email_verified_at' => now()])
            ->syncRoles(['member']);

        User::updateOrCreate(['email' => 'unverified@example.org'], ['name' => 'Demo Unverified', 'phone' => '9800000011', 'password' => 'Password@123', 'status' => 'active', 'email_verified_at' => null])
            ->syncRoles(['member']);
    }
}
