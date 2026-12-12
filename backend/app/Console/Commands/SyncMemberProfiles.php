<?php

namespace App\Console\Commands;

use App\Models\MembershipApplication;
use Illuminate\Console\Command;

/** One-time fix for members approved before profiles were filled from the application form. */
class SyncMemberProfiles extends Command
{
    protected $signature = 'members:sync-profiles';
    protected $description = 'Fill empty profile fields (gender, occupation, district, municipality, ward, address) of approved members from their application';

    public function handle(): int
    {
        $count = 0;

        MembershipApplication::where('status', 'approved')->whereNotNull('user_id')->with('user')->each(function ($app) use (&$count) {
            $user = $app->user;
            if (! $user) {
                return;
            }
            $changed = false;
            foreach ($app->profileFields() as $column => $value) {
                if ($column !== 'phone' && ($user->{$column} === null || $user->{$column} === '')) {
                    $user->forceFill([$column => $value]);
                    $changed = true;
                }
            }
            if ($changed) {
                $user->save();
                $count++;
            }
        });

        $this->info("Updated {$count} member profile(s).");

        return self::SUCCESS;
    }
}
