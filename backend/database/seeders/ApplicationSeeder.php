<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\MemberPosition;
use App\Models\MembershipApplication;
use App\Models\PositionRequest;
use App\Models\User;
use Illuminate\Database\Seeder;

/** Sample applications and a position nomination so the approval pages are not empty. */
class ApplicationSeeder extends Seeder
{
    public function run(): void
    {
        $branches = Branch::all()->keyBy('name');
        $people = [
            ['Sunita Shrestha', 'sunita@example.com', '9841000001', 'Kathmandu Branch', 'pending'],
            ['Bikash Maharjan', 'bikash@example.com', '9841000002', 'Kathmandu Branch', 'pending'],
            ['Anita Tamang',    'anita@example.com',  '9841000003', 'Pokhara Branch',    'pending'],
            ['Ramesh Gurung',   'ramesh@example.com', '9841000004', 'Pokhara Branch',    'pending'],
            ['Dipak Karki',     'dipak@example.com',  '9841000005', 'Lalitpur Branch',   'pending'],
            ['Mina Rai',        'mina@example.com',   '9841000006', 'Kathmandu Branch',  'rejected'],
        ];

        foreach ($people as $i => [$name, $email, $phone, $branch, $status]) {
            $app = MembershipApplication::create([
                'name' => $name,
                'email' => $email,
                'phone' => $phone,
                'date_of_birth' => '1995-04-12',
                'province' => $branches[$branch]->province,
                'branch_id' => $branches[$branch]->id,
                'address' => 'Ward ' . ($i + 1) . ', ' . $branches[$branch]->district,
                'occupation' => 'Teacher',
                'motivation' => 'I would like to support the cultural programmes of the community.',
                'form_data' => ['name_np' => 'नमुना नाम', 'parent' => 'Parent name', 'nationality' => 'Nepali', 'interest' => 'Language classes'],
            ]);
            $app->forceFill(['reference' => 'APP-' . str_pad((string) $app->id, 6, '0', STR_PAD_LEFT)])->save();

            if ($i === 1) { // one application already has an interview date
                $officer = User::where('email', 'membership@example.org')->first();
                $app->forceFill(['status' => 'interview', 'interview_at' => now()->addDays(3)->setTime(11, 0), 'interview_venue' => 'Kathmandu Branch office', 'scheduled_by' => $officer?->id])->save();
            }

            if ($status === 'rejected') {
                $app->forceFill(['status' => 'rejected', 'decided_at' => now()->subDay(), 'decision_reason' => 'Incomplete address.'])->save();
            }
        }

        // The Kathmandu branch admin nominates the demo member as an advisor.
        $nominator = User::where('email', 'branch@example.org')->first();
        $nominee = User::where('email', 'member@example.org')->first();
        if ($nominator && $nominee) {
            PositionRequest::create([
                'user_id' => $nominee->id,
                'position' => 'advisor',
                'branch_id' => $nominee->branch_id,
                'requested_by' => $nominator->id,
                'note' => 'Active volunteer for five years.',
            ]);
        }

        // One executive member already in office.
        $exec = User::whereNotNull('member_no')->where('email', '!=', 'member@example.org')->where('status', 'active')->first();
        $admin = User::where('email', 'admin@example.org')->first();
        if ($exec && $admin) {
            MemberPosition::create(['user_id' => $exec->id, 'position' => 'executive', 'branch_id' => $exec->branch_id, 'appointed_by' => $admin->id, 'appointed_at' => now()->subMonths(2)]);
        }
    }
}
