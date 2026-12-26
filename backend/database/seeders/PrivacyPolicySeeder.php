<?php

namespace Database\Seeders;

use App\Models\SitePage;
use App\Models\User;
use App\Support\Html;
use Illuminate\Database\Seeder;

/**
 * A sample privacy policy for the public Privacy page (and the admin editor). Development only.
 * It never overwrites a policy that already exists, so edits made in the dashboard are safe.
 * Have the organization (and a lawyer) review the wording before the site goes live.
 */
class PrivacyPolicySeeder extends Seeder
{
    public function run(): void
    {
        if (SitePage::where('key', 'privacy')->exists()) {
            return;
        }

        SitePage::create([
            'key' => 'privacy',
            'title' => 'Privacy policy',
            'body' => Html::clean(self::BODY),
            'updated_by' => User::where('email', 'admin@example.org')->value('id'),
        ]);
    }

    private const BODY = <<<'HTML'
<p>This is a <strong>sample policy</strong> for development. Replace it with the organization's own text from the dashboard (Privacy policy) before the website goes live.</p>
<p><em>Last updated: December 2026</em></p>

<h2>1. Who we are</h2>
<p>This website is run by the cultural community organization and its branches ("we", "us"). This policy explains what personal information we collect through the website, why we collect it and how we look after it.</p>

<h2>2. What we collect</h2>
<ul>
<li><strong>Membership application:</strong> name, date of birth, gender, phone number, email address, address, occupation, family details asked on the form, branch and a passport-size photo.</li>
<li><strong>Executive member application:</strong> the details above, plus your reasons, experience and the committee or department you apply to.</li>
<li><strong>Account:</strong> email address, password (stored only in encrypted form), login times and the email codes used for two-step sign-in.</li>
<li><strong>Contact form:</strong> your name, email, phone number and message.</li>
<li><strong>Technical data:</strong> browser type and basic server logs, kept for security and fixing errors.</li>
</ul>

<h2>3. Why we use it</h2>
<ul>
<li>To review membership applications, arrange interviews and issue membership cards.</li>
<li>To keep the member register of each branch and the central committee.</li>
<li>To send notices about meetings, programmes and decisions that affect you.</li>
<li>To answer messages sent through the contact form.</li>
<li>To keep the website and accounts secure.</li>
</ul>

<h2>4. Who can see it</h2>
<p>Your details are visible only to the people who need them for their work: the membership officer, secretary and committee members of your branch, and the central committee. A branch can see only its own members.</p>
<p>The public pages show only your <strong>name, photo, position and branch</strong>, and only if you hold a post such as organizer, office manager, advisor or executive member. Your phone number, address, date of birth and email are never shown publicly.</p>
<p>We do not sell your information. We share it with others only when the law requires it.</p>

<h2>5. Membership card verification</h2>
<p>Anyone who scans the QR code on a membership card can see whether the card is valid, together with the holder's name, photo and member number. No other details are shown.</p>

<h2>6. How long we keep it</h2>
<p>We keep member records while you are a member and for a reasonable period afterwards for the organization's records. Rejected applications and contact messages are deleted when they are no longer needed.</p>

<h2>7. How we protect it</h2>
<ul>
<li>Passwords are stored in encrypted form.</li>
<li>Office holders sign in with a password and an emailed code.</li>
<li>Each person's access depends on their role and branch.</li>
<li>Uploaded files are checked for type and size.</li>
</ul>
<p>No website is completely secure, so please keep your password private and sign out on shared computers.</p>

<h2>8. Your choices</h2>
<ul>
<li>You can see and update your details and photo from your profile.</li>
<li>You can ask us to correct or delete your information, or to stop sending notices, by writing to the address below.</li>
<li>You can ask to leave the organization; your account will then be closed.</li>
</ul>

<h2>9. Cookies and local storage</h2>
<p>The website uses your browser's storage only for things you need, such as staying signed in and remembering your theme, text size and language settings. We do not use advertising cookies.</p>

<h2>10. Children</h2>
<p>The membership form is meant for adults. If a young person joins, a parent or guardian should complete the application.</p>

<h2>11. Changes to this policy</h2>
<p>When we change this policy, the new text and its date will appear on this page.</p>

<h2>12. Contact us</h2>
<p>Questions about this policy or your information can be sent through the Contact page, or to the central office at <strong>info@example.org</strong>.</p>
HTML;
}
