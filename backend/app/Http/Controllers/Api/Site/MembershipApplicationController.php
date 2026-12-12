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
    /** POST /membership/applications  (public, multipart). The application goes to the chosen branch's membership officer. */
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

    /** Tell the branch's membership officers (or, if it has none, its branch chairperson) and confirm to the applicant. */
    private function notify(MembershipApplication $application): void
    {
        try {
            $officers = User::role('membership-officer')->where('branch_id', $application->branch_id)->where('status', 'active')->get();
            if ($officers->isEmpty()) {
                $officers = User::role('branch-chairperson')->where('branch_id', $application->branch_id)->where('status', 'active')->get();
            }

            Notification::send($officers, new NewApplicationReceived($application));
            Notification::route('mail', $application->email)->notify(new ApplicationReceived($application));
        } catch (\Throwable $e) {
            report($e); // a mail problem must never lose the application
        }
    }
}
