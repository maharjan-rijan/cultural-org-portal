<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Models\MemberPosition;
use Illuminate\Http\JsonResponse;

class PositionDirectoryController extends Controller
{
    /**
     * GET /members/positions/{position}   (public) organizer | office-manager | advisor | executive
     * The people currently appointed to that position, each with the branch they belong to.
     * General members are never listed publicly.
     */
    public function index(string $position): JsonResponse
    {
        abort_unless(array_key_exists($position, MemberPosition::POSITIONS), 404);

        $rows = MemberPosition::active()->where('position', $position)
            ->whereHas('user', fn ($q) => $q->where('status', 'active'))
            ->with(['user', 'branch'])
            ->get()
            ->sortBy(fn ($p) => [$p->branch?->name ?? '~', $p->user->name])
            ->values();

        return response()->json(['data' => $rows->map(fn ($p) => [
            'id'       => $p->id,
            'name'     => $p->user->name,
            'position' => MemberPosition::POSITIONS[$position],
            'photo'    => $p->user->avatar_path ? url('storage/'.$p->user->avatar_path) : null,
            'branch'   => $p->branch ? ['id' => $p->branch->id, 'name' => $p->branch->name, 'province' => $p->branch->province] : null,
        ])]);
    }
}
