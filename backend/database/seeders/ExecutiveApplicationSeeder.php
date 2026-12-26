<?php

namespace Database\Seeders;

use App\Models\ExecutiveApplication;
use App\Models\MemberPosition;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Two executive applications from ordinary members so the secretary's screen has something to decide:
 * one waiting, one with an interview date. Development only.
 */
class ExecutiveApplicationSeeder extends Seeder
{
    public function run(): void
    {
        // Plain members with a member number, not the demo member (kept free for trying the form), not suspended.
        $members = User::role('member')->whereNotNull('member_no')->where('status', 'active')
            ->whereNotIn('email', ['member@example.org', 'unverified@example.org'])
            ->whereNotIn('id', MemberPosition::active()->pluck('user_id')) // people already in office do not apply
            ->orderBy('id')->take(2)->get();
        $secretary = User::where('email', 'secretary@example.org')->first();

        foreach ($members as $i => $u) {
            $app = ExecutiveApplication::firstOrCreate(['user_id' => $u->id], [
                'branch_id' => $u->branch_id,
                'position' => $i === 0 ? 'Executive Member' : 'Coordinator',
                'committee_level' => 'Central',
                'department' => $i === 0 ? 'Culture' : 'Youth',
                'form_data' => ['reason' => 'I want to serve the community at the central level.', 'experience' => 'Five years as a volunteer.'],
            ]);
            $app->forceFill(['reference' => 'EX-' . str_pad((string) $app->id, 6, '0', STR_PAD_LEFT)])->save();

            if ($i === 1 && $secretary) {
                $app->forceFill(['status' => 'interview', 'interview_at' => now()->addDays(4)->setTime(14, 0), 'interview_venue' => 'Central office, Kathmandu', 'scheduled_by' => $secretary->id])->save();
            }
        }
    }
}
