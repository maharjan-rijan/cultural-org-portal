<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Models\Committee;
use App\Models\CommitteePost;
use App\Support\Permissions;
use App\Support\PublicDirectory;
use Illuminate\Http\JsonResponse;

class CommitteeController extends Controller
{
    private const OFFICE_BEARERS = ['chairperson', 'vice-chairperson', 'general-secretary', 'secretary', 'treasurer'];

    /** GET /committee/central   (public) the central committee: office bearers and executive members, from the users who hold those roles */
    public function central(): JsonResponse
    {
        $group = fn (string $key, string $title, string $native, array $roles) => [
            'key' => $key, 'title' => $title, 'native' => $native,
            'members' => PublicDirectory::holders($roles)
                ->map(fn ($h) => PublicDirectory::person($h['user'], Permissions::LABELS[$h['role']]))->all(),
        ];

        return response()->json(['data' => [
            'groups' => array_values(array_filter([
                $group('office-bearers', 'Office bearers', 'पदाधिकारी', self::OFFICE_BEARERS),
                $group('executive-members', 'Executive members', 'कार्यकारिणी सदस्य', ['executive-member']),
            ], fn ($g) => $g['members'] !== [])),
        ]]);
    }

    /** GET /committee/{level}   (public) provincial | district | local committees with their chairperson and secretary */
    public function units(string $level): JsonResponse
    {
        abort_unless(in_array($level, Committee::LEVELS, true), 404);

        $rows = Committee::where('level', $level)->with(['posts.user'])->orderBy('province')->orderBy('name')->get();
        $person = fn (?CommitteePost $post) => $post && $post->displayName() ? [
            'name'  => $post->displayName(),
            'photo' => $post->user?->avatar_path ? url('storage/'.$post->user->avatar_path) : null,
        ] : null;

        return response()->json(['data' => $rows->map(fn (Committee $c) => [
            'id'          => $c->id,
            'name'        => $c->name,
            'province'    => $c->province,
            'district'    => $c->district,
            'type'        => $c->type,
            'area'        => collect([$c->district, $c->province])->filter()->implode(', '),
            'phone'       => $c->phone,
            'email'       => $c->email,
            'term'        => $c->term,
            'chairperson' => $person($c->posts->firstWhere('position', 'chairperson')),
            'secretary'   => $person($c->posts->firstWhere('position', 'secretary')),
        ])->values()]);
    }
}
