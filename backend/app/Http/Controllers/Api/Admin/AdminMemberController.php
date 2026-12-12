<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\MemberResource;
use App\Models\User;
use App\Support\Access;
use App\Support\Permissions;
use Illuminate\Http\Request;

class AdminMemberController extends Controller
{
    /** GET /admin/members?q=&status=&branch_id=   (members = accounts that have a member number) */
    public function index(Request $request)
    {
        $query = Access::scope(User::query()->whereNotNull('member_no'), $request->user())->with(['branch', 'positions']);

        if (in_array($request->query('status'), ['active', 'suspended'], true)) {
            $query->where('status', $request->query('status'));
        }
        if ($request->filled('branch_id')) {
            $query->where('branch_id', (int) $request->query('branch_id'));
        }
        if ($q = trim((string) $request->query('q'))) {
            $query->where(fn ($w) => $w->where('name', 'like', "%{$q}%")->orWhere('email', 'like', "%{$q}%")->orWhere('member_no', 'like', "%{$q}%"));
        }

        return MemberResource::collection($query->orderBy('name')->paginate(15));
    }

    /** POST /admin/members/{user}/renew   adds one year (from today, or from the current expiry if that is later) */
    public function renew(Request $request, User $user): MemberResource
    {
        abort_unless($user->member_no !== null, 404);
        abort_unless(Access::canAccessBranch($request->user(), $user->branch_id), 403, 'This member belongs to another branch.');

        $from = ($user->membership_expires_at && $user->membership_expires_at->isFuture()) ? $user->membership_expires_at : today();
        $user->forceFill(['membership_expires_at' => $from->copy()->addYear(), 'member_since' => $user->member_since ?? today()])->save();

        return new MemberResource($user->load(['branch', 'positions']));
    }

    /** PATCH /admin/members/{user}/status  { status: active|suspended } */
    public function setStatus(Request $request, User $user): MemberResource
    {
        abort_unless($user->member_no !== null, 404);
        abort_unless(Access::canAccessBranch($request->user(), $user->branch_id), 403, 'This member belongs to another branch.');
        abort_if($user->id === $request->user()->id, 422, 'You cannot change your own status.');
        abort_if($user->hasAnyRole(Permissions::STAFF_ROLES), 403, 'Staff accounts are managed under Users and roles.');

        $data = $request->validate(['status' => ['required', 'in:active,suspended']]);
        $user->forceFill(['status' => $data['status']])->save();

        if ($data['status'] === 'suspended') {
            $user->tokens()->delete(); // sign them out
        }

        return new MemberResource($user->load(['branch', 'positions']));
    }
}
