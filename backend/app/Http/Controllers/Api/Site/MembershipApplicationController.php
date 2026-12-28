<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreApplicationRequest;
use App\Models\MembershipApplication;
use App\Models\User;
use App\Notifications\ApplicationReceived;
use App\Notifications\NewApplicationReceived;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Notification;

class MembershipApplicationController extends Controller
{
    /** POST /membership/applications  (public, multipart). The application goes to the chosen branch's secretary. */
    public function store(StoreApplicationRequest $request): JsonResponse
    {
        $data = $request->safe()->only(['name', 'email', 'phone', 'date_of_birth', 'province', 'branch_id', 'address', 'occupation', 'motivation']);
        $data['form_data'] = $request->input('form', []);
        $data['photo_path'] = $request->file('photo')->store('applications/photos', 'public'); // random file name

        $application = MembershipApplication::create($data);
        $application->forceFill(['reference' => 'APP-'.str_pad((string) $application->id, 6, '0', STR_PAD_LEFT)])->save();
        $application->load('branch');

        $this->notify($application);

        return response()->json(['message' => 'Application received.', 'reference' => $application->reference], 201);
    }

    /**
     * Who must see a new application: the secretary of the branch the applicant chose; if it has none, its membership officers, then its chairperson;
     * if the branch has nobody at all, the central office (admin, chairperson, general secretary, super admin), so it is never unseen.
     */
    private function recipients(MembershipApplication $application)
    {
        foreach (['branch-secretary', 'membership-officer', 'branch-chairperson'] as $role) {
            $users = User::role($role)->where('branch_id', $application->branch_id)->where('status', 'active')->get();
            if ($users->isNotEmpty()) {
                return $users;
            }
        }

        return User::role(['admin', 'chairperson', 'general-secretary', 'super-admin'])->where('status', 'active')->get();
    }

    /** Tell the people above and confirm to the applicant. A mail problem must never lose the application. */
    private function notify(MembershipApplication $application): void
    {
        try {
            foreach ($this->recipients($application) as $user) {
                try {
                    $user->notify(new NewApplicationReceived($application));
                } catch (\Throwable $e) {
                    report($e);   // one bad mailbox must not stop the others
                }
            }
        } catch (\Throwable $e) {
            report($e);
        }

        try {
            Notification::route('mail', $application->email)->notify(new ApplicationReceived($application));
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
