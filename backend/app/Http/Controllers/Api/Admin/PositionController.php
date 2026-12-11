<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\MemberPositionResource;
use App\Models\MemberPosition;
use App\Models\User;
use App\Support\Access;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PositionController extends Controller
{
    /** GET /admin/positions?position=   current office holders (branch admin: own branch only) */
    public function index(Request $request)
    {
        $query = Access::scope(MemberPosition::active(), $request->user())->with(['user', 'branch', 'appointer']);

        if ($request->filled('position')) {
            $query->where('position', $request->query('position'));
        }

        return MemberPositionResource::collection($query->latest('appointed_at')->paginate(20));
    }

    /** POST /admin/positions  { user_id, position }   admin appoints directly */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id'  => ['required', 'integer', 'exists:users,id'],
            'position' => ['required', Rule::in(array_keys(MemberPosition::POSITIONS))],
        ]);

        $member = User::findOrFail($data['user_id']);
        abort_unless($member->member_no !== null && $member->status === 'active', 422, 'Only active members can be appointed.');
        abort_if(MemberPosition::active()->where('user_id', $member->id)->where('position', $data['position'])->exists(), 422, 'This member already holds that position.');

        $position = MemberPosition::create([
            'user_id' => $member->id, 'position' => $data['position'], 'branch_id' => $member->branch_id,
            'appointed_by' => $request->user()->id, 'appointed_at' => now(),
        ]);

        return response()->json(['message' => 'Member appointed.', 'data' => new MemberPositionResource($position->load(['user', 'branch', 'appointer']))], 201);
    }

    /** DELETE /admin/positions/{id}   ends the appointment (kept in history) */
    public function destroy(MemberPosition $position): JsonResponse
    {
        abort_if($position->ended_at !== null, 409, 'This appointment has already ended.');
        $position->forceFill(['ended_at' => now()])->save();

        return response()->json(['message' => 'Appointment ended.']);
    }

    /** GET /admin/member-options?q=  members to pick from (scoped); used by the nominate / appoint dialogs. */
    public function memberOptions(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q'));
        $rows = Access::scope(User::query()->whereNotNull('member_no')->where('status', 'active'), $request->user())
            ->when($q !== '', fn ($w) => $w->where(fn ($x) => $x->where('name', 'like', "%{$q}%")->orWhere('member_no', 'like', "%{$q}%")))
            ->orderBy('name')->limit(20)->get(['id', 'name', 'member_no']);

        return response()->json(['data' => $rows]);
    }
}
