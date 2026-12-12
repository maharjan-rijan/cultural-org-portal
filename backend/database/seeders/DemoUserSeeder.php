<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\User;
use Illuminate\Database\Seeder;

/** Demo accounts for development. All use the password  Password@123 . Never run in production. */
class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        $kathmandu = Branch::where('name', 'Kathmandu Branch')->value('id');
        $pokhara = Branch::where('name', 'Pokhara Branch')->value('id');

        // role, name, email, phone, branch_id, member_no
        $accounts = [
            ['super-admin',        'Demo Super Admin',        'superadmin@example.org',  '9800000001', null,       null],
            ['admin',              'Demo Admin',              'admin@example.org',       '9800000002', null,       null],
            ['content-editor',     'Demo Content Editor',     'editor@example.org',      '9800000003', null,       null],
            ['reviewer',           'Demo Reviewer',           'reviewer@example.org',    '9800000004', null,       null],
            ['event-manager',      'Demo Event Manager',      'events@example.org',      '9800000005', null,       null],
            ['membership-officer', 'Demo Membership Officer (Kathmandu)', 'membership@example.org',  '9800000006', $kathmandu, null],
            ['membership-officer', 'Demo Membership Officer (Pokhara)',   'membership2@example.org', '9800000013', $pokhara,   null],
            ['chapter-admin',      'Demo Branch Admin (Kathmandu)', 'branch@example.org',  '9800000008', $kathmandu, null],
            ['chapter-admin',      'Demo Branch Admin (Pokhara)',   'branch2@example.org',  '9800000012', $pokhara,   null],
            ['member',             'Demo Member',             'member@example.org',      '9800000009', $kathmandu, 'GM-9001'],
        ];

        foreach ($accounts as [$role, $name, $email, $phone, $branchId, $memberNo]) {
            $user = User::updateOrCreate(
                ['email' => $email],
                ['name' => $name, 'phone' => $phone, 'password' => 'Password@123', 'status' => 'active', 'email_verified_at' => now()],
            );
            $user->forceFill(['branch_id' => $branchId, 'member_no' => $memberNo, 'member_since' => today()->subMonths(2), 'membership_expires_at' => today()->subMonths(2)->addYear()])->save();
            $user->syncRoles([$role]);
            $user->issueMembership(); // every account has an ID card (staff get a generated number)
        }

        // Ordinary members spread over the Kathmandu and Pokhara branches (and a few others).
        $branchIds = Branch::pluck('id')->all();
        User::factory()->count(20)->create()->each(function (User $u, int $i) use ($branchIds) {
            $u->forceFill([
                'branch_id' => $branchIds[$i % count($branchIds)],
                'member_no' => 'GM-' . str_pad((string) $u->id, 4, '0', STR_PAD_LEFT),
                'member_since' => today()->subMonths(2),
                'membership_expires_at' => today()->subMonths(2)->addYear()
            ])->save();
            $u->assignRole('member');
        });

        User::updateOrCreate(['email' => 'suspended@example.org'], ['name' => 'Demo Suspended', 'phone' => '9800000010', 'password' => 'Password@123', 'status' => 'suspended', 'email_verified_at' => now()])
            ->forceFill(['branch_id' => $kathmandu, 'member_no' => 'GM-9002', 'member_since' => today()->subYears(2), 'membership_expires_at' => today()->subYear()])->save();
        User::where('email', 'suspended@example.org')->first()->syncRoles(['member']);

        // Registered on the website but not a member yet (no member number).
        User::updateOrCreate(['email' => 'unverified@example.org'], ['name' => 'Demo Unverified', 'phone' => '9800000011', 'password' => 'Password@123', 'status' => 'active', 'email_verified_at' => null])
            ->syncRoles(['member']);
    }
}
