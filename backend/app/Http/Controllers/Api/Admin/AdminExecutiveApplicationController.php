<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ExecutiveApplicationResource;
use App\Models\ExecutiveApplication;
use App\Notifications\ExecutiveApplicationDecided;
use App\Notifications\ExecutiveInterviewScheduled;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/** Executive member applications. The secretary of the central committee interviews, approves or rejects; others only review. */
class AdminExecutiveApplicationController extends Controller
{
    private const WITH = ['user', 'branch', 'scheduler', 'decider'];

    /** GET /admin/executive-applications?status=&q= */
    public function index(Request $request)
    {
        $query = ExecutiveApplication::query()->with(self::WITH);

        if (in_array($request->query('status'), ['pending', 'interview', 'approved', 'rejected'], true)) {
            $query->where('status', $request->query('status'));
        }
        if ($q = trim((string) $request->query('q'))) {
            $query->where(fn($w) => $w->where('reference', 'like', "%{$q}%")
                ->orWhereHas('user', fn($u) => $u->where('name', 'like', "%{$q}%")->orWhere('email', 'like', "%{$q}%")->orWhere('member_no', 'like', "%{$q}%")));
        }

        return ExecutiveApplicationResource::collection(
            $query->orderByRaw("case status when 'pending' then 0 when 'interview' then 1 else 2 end")->latest()->paginate(15)
        );
    }

    /** POST /admin/executive-applications/{id}/interview  { interview_at, venue, note? } */
    public function interview(Request $request, ExecutiveApplication $application): JsonResponse
    {
        Gate::authorize('executive-applications.schedule');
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
        $application->load(self::WITH);

        try {
            $application->user->notify(new ExecutiveInterviewScheduled($application));
        } catch (\Throwable $e) {
            report($e); // the interview is saved even if the mail fails
        }

        return response()->json(['message' => 'Interview scheduled. The applicant was notified.', 'data' => new ExecutiveApplicationResource($application)]);
    }

    /** POST /admin/executive-applications/{id}/decision  { decision: approved|rejected, reason? } */
    public function decide(Request $request, ExecutiveApplication $application): JsonResponse
    {
        Gate::authorize('executive-applications.decide');

        $data = $request->validate([
            'decision' => ['required', 'in:approved,rejected'],
            'reason'   => ['required_if:decision,rejected', 'nullable', 'string', 'max:500'],
        ]);

        DB::transaction(function () use ($application, $data, $request) {
            $locked = ExecutiveApplication::whereKey($application->id)->lockForUpdate()->first();
            abort_unless($locked->isOpen(), 409, 'This application was already decided.');
            abort_if($data['decision'] === 'approved' && $locked->status !== 'interview', 422, 'Schedule the interview first. An executive member can be approved only after the interview.');

            if ($data['decision'] === 'approved') {
                $user = $locked->user;
                // A plain member becomes an executive member. Someone who already holds a committee role keeps it.
                if (! $user->hasAnyRole(Permissions::STAFF_ROLES)) {
                    $user->syncRoles(['executive-member']);
                }
            }

            $locked->forceFill([
                'status'          => $data['decision'],
                'decided_by'      => $request->user()->id,
                'decided_at'      => now(),
                'decision_reason' => $data['reason'] ?? null,
            ])->save();
        });

        $application->refresh()->load(self::WITH);

        try {
            $application->user->notify(new ExecutiveApplicationDecided($application));
        } catch (\Throwable $e) {
            report($e);
        }

        return response()->json(['message' => $data['decision'] === 'approved' ? 'Executive member approved.' : 'Application rejected.', 'data' => new ExecutiveApplicationResource($application)]);
    }
}
