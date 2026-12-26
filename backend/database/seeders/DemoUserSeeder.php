<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Demo accounts for development, one per charter role (see App\Support\Rbac for what each may do).
 * All use the password  Password@123 . Never run in production.
 *
 * Office roles (everything except member) are asked for an emailed 6-digit code after the password.
 * With MAIL_MAILER=log the code is written to storage/logs/laravel.log.
 */
class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        $kathmandu = Branch::where('name', 'Kathmandu Branch')->value('id');
        $pokhara = Branch::where('name', 'Pokhara Branch')->value('id');

        // role, name, email, phone, branch_id, member_no
        $accounts = [
            // System
            ['super-admin',        'Demo Super Admin',        'superadmin@example.org',  '9800000001', null, null],
            ['admin',              'Demo Admin',              'admin@example.org',       '9800000002', null, null],

            // Central committee (every branch)
            ['chairperson',        'Demo Chairperson',        'chairperson@example.org',        '9800000003', null, null],
            ['vice-chairperson',   'Demo Vice-chairperson',   'vicechairperson@example.org',    '9800000004', null, null],
            ['general-secretary',  'Demo General Secretary',  'generalsecretary@example.org',   '9800000005', null, null],
            ['secretary',          'Demo Secretary',          'secretary@example.org',          '9800000007', null, null],
            ['treasurer',          'Demo Treasurer',          'treasurer@example.org',          '9800000014', null, null],
            ['executive-member',   'Demo Executive Member',   'executive@example.org',          '9800000015', null, null],

            // Branch committees (own branch only)
            ['branch-chairperson', 'Demo Branch Chairperson (Kathmandu)', 'branch@example.org',  '9800000008', $kathmandu, null],
            ['branch-chairperson', 'Demo Branch Chairperson (Pokhara)',   'branch2@example.org', '9800000012', $pokhara,   null],
            ['branch-secretary',   'Demo Branch Secretary (Kathmandu)',   'branchsecretary@example.org', '9800000016', $kathmandu, null],
            ['branch-secretary',   'Demo Branch Secretary (Pokhara)',     'branchsecretary2@example.org', '9800000018', $pokhara, null],
            ['branch-treasurer',   'Demo Branch Treasurer (Kathmandu)',   'branchtreasurer@example.org', '9800000017', $kathmandu, null],
            ['branch-treasurer',   'Demo Branch Treasurer (Pokhara)',     'branchtreasurer2@example.org', '9800000019', $pokhara, null],
            ['membership-officer', 'Demo Membership Officer (Kathmandu)', 'membership@example.org',  '9800000006', $kathmandu, null],
            ['membership-officer', 'Demo Membership Officer (Pokhara)',   'membership2@example.org', '9800000013', $pokhara,   null],

            // General member
            ['member',             'Demo Member',             'member@example.org',      '9800000009', $kathmandu, 'GM-9001'],
        ];

        foreach ($accounts as [$role, $name, $email, $phone, $branchId, $memberNo]) {
            $user = User::updateOrCreate(
                ['email' => $email],
                ['name' => $name, 'phone' => $phone, 'password' => 'Password@123', 'status' => 'active', 'email_verified_at' => now()],
            );
            $user->forceFill(['branch_id' => $branchId, 'member_no' => $memberNo, 'member_since' => today()->subMonths(2), 'membership_expires_at' => today()->subMonths(2)->addYear()])->save();
            $user->syncRoles([$role]);
            $user->issueMembership(); // every account has an ID card (committee members get a generated number)
        }

        // Ordinary members spread over the branches.
        $branchIds = Branch::pluck('id')->all();
        for ($i = 0; $i < 20; $i++) {
            $email = 'member'.($i + 1).'@example.net'; // fixed emails, so running the seeder again does not add 20 more
            $u = User::where('email', $email)->first() ?? User::factory()->create(['email' => $email]);
            $u->forceFill(['branch_id' => $branchIds[$i % count($branchIds)], 'member_no' => 'GM-'.str_pad((string) $u->id, 4, '0', STR_PAD_LEFT),
                'member_since' => today()->subMonths(2), 'membership_expires_at' => today()->subMonths(2)->addYear()])->save();
            $u->syncRoles(['member']);
        }

        User::updateOrCreate(['email' => 'suspended@example.org'], ['name' => 'Demo Suspended', 'phone' => '9800000010', 'password' => 'Password@123', 'status' => 'suspended', 'email_verified_at' => now()])
            ->forceFill(['branch_id' => $kathmandu, 'member_no' => 'GM-9002', 'member_since' => today()->subYears(2), 'membership_expires_at' => today()->subYear()])->save();
        User::where('email', 'suspended@example.org')->first()->syncRoles(['member']);

        // Registered on the website but not a member yet (no member number).
        User::updateOrCreate(['email' => 'unverified@example.org'], ['name' => 'Demo Unverified', 'phone' => '9800000011', 'password' => 'Password@123', 'status' => 'active', 'email_verified_at' => null])
            ->syncRoles(['member']);
    }
}
