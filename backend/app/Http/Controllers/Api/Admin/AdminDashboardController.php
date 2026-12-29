<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ApplicationResource;
use App\Models\Branch;
use App\Models\MemberPosition;
use App\Models\MembershipApplication;
use App\Models\PositionRequest;
use App\Models\User;
use App\Support\Access;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDashboardController extends Controller
{
    /** GET /admin/summary   numbers for the overview page, limited to the viewer's branch when they are a branch admin */
    public function summary(Request $request): JsonResponse
    {
        $user = $request->user();
        $branchId = Access::branchId($user);

        $members = Access::scope(User::query()->whereNotNull('member_no'), $user);
        $pending = Access::scope(MembershipApplication::whereIn('status', ['pending', 'interview']), $user);
        $positions = Access::scope(MemberPosition::active(), $user);
        $pendingPositions = Access::scope(PositionRequest::where('status', 'pending'), $user);

        $byBranch = $branchId === null
            ? User::whereNotNull('member_no')->selectRaw('branch_id, count(*) as total')->groupBy('branch_id')->pluck('total', 'branch_id')
            : collect();

        return response()->json(['data' => [
            'scope' => $branchId === null
                ? ['type' => 'all', 'label' => 'All branches']
                : ['type' => 'branch', 'label' => Branch::find($branchId)?->name ?? 'No branch assigned'],
            'members'              => (clone $members)->count(),
            'active_members'       => (clone $members)->where('status', 'active')->count(),
            'pending_applications' => (clone $pending)->count(),
            'pending_positions'    => $pendingPositions->count(),
            'active_positions'     => $positions->count(),
            'by_branch'            => $branchId === null
                ? Branch::orderBy('name')->get(['id', 'name'])->map(fn($b) => ['name' => $b->name, 'members' => (int) ($byBranch[$b->id] ?? 0)])->values()
                : [],
            'latest_applications'  => ApplicationResource::collection(
                Access::scope(MembershipApplication::query(), $user)->with(['branch', 'decider', 'scheduler'])->latest()->limit(5)->get()
            )->resolve(),
        ]]);
    }
}
