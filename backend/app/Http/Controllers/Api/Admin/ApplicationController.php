<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ApplicationResource;
use App\Models\MembershipApplication;
use App\Models\User;
use App\Notifications\ApplicationDecided;
use App\Support\Access;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class ApplicationController extends Controller
{
    /** GET /admin/applications?status=&q=&branch_id=   (branch admin: own branch only) */
    public function index(Request $request)
    {
        $query = Access::scope(MembershipApplication::query(), $request->user())->with(['branch', 'decider']);

        if (in_array($request->query('status'), ['pending', 'approved', 'rejected'], true)) {
            $query->where('status', $request->query('status'));
        }
        if ($request->filled('branch_id')) {
            $query->where('branch_id', (int) $request->query('branch_id'));
        }
        if ($q = trim((string) $request->query('q'))) {
            $query->where(fn($w) => $w->where('name', 'like', "%{$q}%")->orWhere('email', 'like', "%{$q}%")->orWhere('reference', 'like', "%{$q}%"));
        }

        return ApplicationResource::collection($query->orderByRaw("status = 'pending' desc")->latest()->paginate(15));
    }

    public function show(Request $request, MembershipApplication $application): ApplicationResource
    {
        abort_unless(Access::canAccessBranch($request->user(), $application->branch_id), 403, 'This application belongs to another branch.');

        return new ApplicationResource($application->load(['branch', 'decider']));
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
            abort_unless($locked->isPending(), 409, 'This application was already decided.');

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

        $application->refresh()->load(['branch', 'decider']);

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
        $phoneFree = ! User::where('phone', $app->phone)->when($user, fn($q) => $q->where('id', '!=', $user->id))->exists();

        if (! $user) {
            $user = new User([
                'name' => $app->name,
                'email' => $app->email,
                'password' => Str::random(40),
            ]);
            $user->phone = $phoneFree ? $app->phone : null;
            $user->save();
        }

        $user->fill(array_filter([
            'date_of_birth' => $user->date_of_birth ?? $app->date_of_birth,
            'province'      => $user->province ?? $app->province,
            'address'       => $user->address ?? $app->address,
            'occupation'    => $user->occupation ?? $app->occupation,
            'phone'         => $user->phone ?? ($phoneFree ? $app->phone : null),
        ]));
        $user->forceFill([
            'branch_id' => $app->branch_id,
            'member_no' => $user->member_no ?? 'GM-' . str_pad((string) $user->id, 4, '0', STR_PAD_LEFT),
            'status'    => 'active',
        ]);

        // Membership lasts one year from approval (a returning member whose membership ran out starts a new year).
        if ($user->member_since === null || ! $user->membershipIsValid()) {
            $user->member_since = $user->member_since ?? today();
            $user->membership_expires_at = today()->addYear();
        }
        $user->save();

        if ($user->roles()->count() === 0) {
            $user->assignRole('member');
        }

        return $user;
    }
}
