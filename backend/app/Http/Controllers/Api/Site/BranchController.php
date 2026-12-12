<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\User;
use App\Support\Permissions;
use App\Support\PublicDirectory;
use Illuminate\Http\JsonResponse;

class BranchController extends Controller
{
    /** The public site shows only these two people for a branch. */
    private const SHOWN_ROLES = ['branch-chairperson', 'branch-secretary'];

    /** GET /branches  (public: used by the membership form) */
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Branch::orderBy('province')->orderBy('name')->get(['id', 'name', 'province', 'district']),
        ]);
    }

    /** GET /branches/directory   (public) every branch with its contact details, member count, chairperson and secretary */
    public function directory(): JsonResponse
    {
        $branches = Branch::orderBy('province')->orderBy('name')->get();
        $ids = $branches->pluck('id')->all();

        $committee = PublicDirectory::holders(self::SHOWN_ROLES, $ids)->groupBy(fn ($h) => $h['user']->branch_id);
        $counts = User::whereNotNull('member_no')->where('status', 'active')->whereIn('branch_id', $ids)
            ->groupBy('branch_id')->selectRaw('branch_id, count(*) as total')->pluck('total', 'branch_id');

        return response()->json(['data' => $branches->map(function (Branch $b) use ($committee, $counts) {
            $people = $committee->get($b->id, collect());
            $chair = $people->first(fn ($h) => $h['role'] === 'branch-chairperson');

            return [
                'id'            => $b->id,
                'name'          => $b->name,
                'province'      => $b->province,
                'district'      => $b->district,
                'address'       => $b->address,
                'contact'       => $b->contact_person ?: $chair['user']->name ?? null,
                'phone'         => $b->phone,
                'email'         => $b->email,
                'members_count' => (int) ($counts[$b->id] ?? 0),
                'committee'     => $people->map(fn ($h) => PublicDirectory::person($h['user'], Permissions::LABELS[$h['role']]))->values(),
            ];
        })->values()]);
    }
}
