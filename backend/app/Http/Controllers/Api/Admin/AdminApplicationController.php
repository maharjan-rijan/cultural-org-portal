<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ApplicationResource;
use App\Models\MembershipApplication;
use App\Models\User;
use App\Notifications\ApplicationDecided;
use App\Notifications\InterviewScheduled;
use App\Support\Access;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AdminApplicationController extends Controller
{
    /** GET /admin/applications?status=&q=&branch_id=   (branch admin: own branch only) */
    public function index(Request $request)
    {
        $query = Access::scope(MembershipApplication::query(), $request->user())->with(['branch', 'decider', 'scheduler']);

        if (in_array($request->query('status'), ['pending', 'interview', 'approved', 'rejected'], true)) {
            $query->where('status', $request->query('status'));
        }
        if ($request->filled('branch_id')) {
            $query->where('branch_id', (int) $request->query('branch_id'));
        }
        if ($q = trim((string) $request->query('q'))) {
            $query->where(fn ($w) => $w->where('name', 'like', "%{$q}%")->orWhere('email', 'like', "%{$q}%")->orWhere('reference', 'like', "%{$q}%"));
        }

        return ApplicationResource::collection($query->orderByRaw("case status when 'pending' then 0 when 'interview' then 1 else 2 end")->latest()->paginate(15));
    }

    public function show(Request $request, MembershipApplication $application): ApplicationResource
    {
        abort_unless(Access::canAccessBranch($request->user(), $application->branch_id), 403, 'This application belongs to another branch.');

        return new ApplicationResource($application->load(['branch', 'decider', 'scheduler']));
    }

    /** POST /admin/applications/{id}/interview  { interview_at, venue, note? }   set or change the interview; the applicant is e-mailed */
    public function interview(Request $request, MembershipApplication $application): JsonResponse
    {
        Gate::authorize('applications.schedule');
        abort_unless(Access::canAccessBranch($request->user(), $application->branch_id), 403, 'This application belongs to another branch.');
        abort_unless($application->isOpen(), 409, 'This application was already decided.');

        $data = $request->validate([
            'interview_at' => ['required', 'date', 'after:now'],
            'venue'        => ['required', 'string', 'max:255'],
            'note'         => ['nullable', 'string', 'max:500'],
        ]);

        $application->forceFill([
            'status'          => 'interview',
            'interview_at'    => $data['interview_at'],
            'interview_venue' => $data['venue'],
            'interview_note'  => $data['note'] ?? null,
            'scheduled_by'    => $request->user()->id,
        ])->save();
        $application->load(['branch', 'decider', 'scheduler']);

        try {
            Notification::route('mail', $application->email)->notify(new InterviewScheduled($application));
        } catch (\Throwable $e) {
            report($e); // the interview is saved even if the mail fails
        }

        return response()->json(['message' => 'Interview scheduled. The applicant was notified.', 'data' => new ApplicationResource($application)]);
    }

    /** POST /admin/applications/{id}/decision  { decision: approved|rejected, reason? } */
    public function decide(Request $request, MembershipApplication $application): JsonResponse
    {
        Gate::authorize('applications.decide');
        abort_unless(Access::canAccessBranch($request->user(), $application->branch_id), 403, 'This application belongs to another branch.');

        $data = $request->validate([
            'decision' => ['required', 'in:approved,rejected'],
            'reason'   => ['required_if:decision,rejected', 'nullable', 'string', 'max:500'],
        ]);

        $newUser = null;

        DB::transaction(function () use ($application, $data, $request, &$newUser) {
            $locked = MembershipApplication::whereKey($application->id)->lockForUpdate()->first();
            abort_unless($locked->isOpen(), 409, 'This application was already decided.');
            abort_if($data['decision'] === 'approved' && $locked->status !== 'interview', 422, 'Schedule the interview first. A member can be approved only after the interview.');

            if ($data['decision'] === 'approved') {
                $newUser = $this->createOrLinkMember($locked);
            }

            $locked->forceFill([
                'status'          => $data['decision'],
                'decided_by'      => $request->user()->id,
                'decided_at'      => now(),
                'decision_reason' => $data['reason'] ?? null,
                'user_id'         => $newUser?->id,
            ])->save();
        });

        $application->refresh()->load(['branch', 'decider', 'scheduler']);

        Notification::route('mail', $application->email)->notify(new ApplicationDecided($application));
        if ($newUser) {
            Password::sendResetLink(['email' => $newUser->email]); // lets the new member choose a password
        }

        return response()->json(['message' => $data['decision'] === 'approved' ? 'Member approved.' : 'Application rejected.', 'data' => new ApplicationResource($application)]);
    }

    /** Creates the account (random password) or links the account this person already registered. */
    private function createOrLinkMember(MembershipApplication $app): User
    {
        $user = User::where('email', $app->email)->first();
        $phoneFree = ! User::where('phone', $app->phone)->when($user, fn ($q) => $q->where('id', '!=', $user->id))->exists();

        if (! $user) {
            $user = new User([
                'name' => $app->name, 'email' => $app->email, 'password' => Str::random(40),
            ]);
            $user->phone = $phoneFree ? $app->phone : null;
            $user->save();
        }

        // Copy the applicant's answers into the profile, but never overwrite what the person already has.
        foreach ($app->profileFields() as $column => $value) {
            if ($user->{$column} === null || $user->{$column} === '') {
                if ($column === 'phone' && ! $phoneFree) {
                    continue; // another account already uses this number
                }
                $user->forceFill([$column => $value]);
            }
        }
        $user->forceFill([
            'branch_id' => $app->branch_id,
            'member_no' => $user->member_no ?? 'GM-'.str_pad((string) $user->id, 4, '0', STR_PAD_LEFT),
            'status'    => 'active',
        ]);

        // Membership lasts one year from approval (a returning member whose membership ran out starts a new year).
        if ($user->member_since === null || ! $user->membershipIsValid()) {
            $user->member_since = $user->member_since ?? today();
            $user->membership_expires_at = today()->addYear();
        }
        $user->save();

        // The photo sent with the application becomes the profile photo (unless the person already has one).
        if (! $user->avatar_path && $app->photo_path && Storage::disk('public')->exists($app->photo_path)) {
            $copy = 'avatars/'.Str::random(40).'.'.pathinfo($app->photo_path, PATHINFO_EXTENSION);
            if (Storage::disk('public')->copy($app->photo_path, $copy)) {
                $user->forceFill(['avatar_path' => $copy])->save();
            }
        }

        if ($user->roles()->count() === 0) {
            $user->assignRole('member');
        }

        return $user;
    }
}
