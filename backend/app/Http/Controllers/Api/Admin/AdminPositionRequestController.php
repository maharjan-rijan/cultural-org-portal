<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\PositionRequestResource;
use App\Models\MemberPosition;
use App\Models\PositionRequest;
use App\Models\User;
use App\Support\Access;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminPositionRequestController extends Controller
{
    /** GET /admin/position-requests?status=   (branch admin: own branch only) */
    public function index(Request $request)
    {
        $query = Access::scope(PositionRequest::query(), $request->user())->with(['user', 'branch', 'requester']);

        if (in_array($request->query('status'), ['pending', 'approved', 'rejected'], true)) {
            $query->where('status', $request->query('status'));
        }

        return PositionRequestResource::collection($query->orderByRaw("status = 'pending' desc")->latest()->paginate(15));
    }

    /** POST /admin/position-requests  { user_id, position, note? }   (branch admin nominates a member of their branch) */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id'  => ['required', 'integer', 'exists:users,id'],
            'position' => ['required', Rule::in(array_keys(MemberPosition::POSITIONS))],
            'note'     => ['nullable', 'string', 'max:500'],
        ]);

        $nominee = User::findOrFail($data['user_id']);
        abort_unless($nominee->member_no !== null && $nominee->status === 'active', 422, 'Only active members can be nominated.');
        abort_unless(Access::canAccessBranch($request->user(), $nominee->branch_id), 403, 'You can only nominate members of your own branch.');

        $alreadyHolds = MemberPosition::active()->where('user_id', $nominee->id)->where('position', $data['position'])->exists();
        $alreadyAsked = PositionRequest::where('user_id', $nominee->id)->where('position', $data['position'])->where('status', 'pending')->exists();
        abort_if($alreadyHolds, 422, 'This member already holds that position.');
        abort_if($alreadyAsked, 422, 'A request for this member and position is already waiting.');

        $req = PositionRequest::create([
            'user_id' => $nominee->id, 'position' => $data['position'], 'branch_id' => $nominee->branch_id,
            'requested_by' => $request->user()->id, 'note' => $data['note'] ?? null,
        ]);

        \App\Notifications\InApp::toRoles(['admin', 'chairperson', 'general-secretary'], 'New position nomination', $nominee->name.' was nominated as '.(MemberPosition::POSITIONS[$data['position']] ?? $data['position']).'.', '/admin/positions');

        return response()->json(['message' => 'Nomination sent to the admin.', 'data' => new PositionRequestResource($req->load(['user', 'branch', 'requester']))], 201);
    }

    /** POST /admin/position-requests/{id}/decision  { decision: approved|rejected, reason? }   (admin only) */
    public function decide(Request $request, PositionRequest $positionRequest): JsonResponse
    {
        $data = $request->validate([
            'decision' => ['required', 'in:approved,rejected'],
            'reason'   => ['required_if:decision,rejected', 'nullable', 'string', 'max:500'],
        ]);

        DB::transaction(function () use ($positionRequest, $data, $request) {
            $locked = PositionRequest::whereKey($positionRequest->id)->lockForUpdate()->first();
            abort_unless($locked->isPending(), 409, 'This request was already decided.');

            if ($data['decision'] === 'approved') {
                $holds = MemberPosition::active()->where('user_id', $locked->user_id)->where('position', $locked->position)->exists();
                abort_if($holds, 422, 'This member already holds that position.');

                MemberPosition::assign($locked->user_id, $locked->position, $locked->branch_id, $request->user()->id);   // replaces the old one
            }

            $locked->forceFill([
                'status' => $data['decision'], 'decided_by' => $request->user()->id,
                'decided_at' => now(), 'decision_reason' => $data['reason'] ?? null,
            ])->save();
        });

        $positionRequest->refresh();
        if ($positionRequest->requested_by) {
            \App\Models\User::find($positionRequest->requested_by)?->notify(new \App\Notifications\InApp('Position request '.$data['decision'], 'Your nomination was '.$data['decision'].'.', '/admin/positions'));
        }

        return response()->json(['message' => $data['decision'] === 'approved' ? 'Position approved.' : 'Request rejected.', 'data' => new PositionRequestResource($positionRequest->refresh()->load(['user', 'branch', 'requester']))]);
    }
}
