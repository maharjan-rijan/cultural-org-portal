<?php

namespace App\Http\Controllers\Api\Site;

use App\Http\Controllers\Controller;
use App\Models\AboutSection;
use App\Models\Branch;
use App\Models\Committee;
use App\Models\MemberPosition;
use App\Models\User;

class AboutController extends Controller
{
    /** GET /about   the saved sections as { key: content }. A section that was never saved is missing (the site uses its built-in text). */
    public function index(): array
    {
        return ['data' => AboutSection::all()->mapWithKeys(fn ($s) => [$s->key => $s->content])->all()];
    }

    /**
     * GET /about/stats   the live numbers on the About page.
     * members   = active members (anyone with a member number) plus everyone who holds a position (organizers, office managers,
     *             advisors, executive members), each counted once.
     * districts = every district known to the database: branches, district committees and the addresses of those members.
     */
    public function stats(): array
    {
        $holders = MemberPosition::active()->pluck('user_id');
        $members = User::where('status', 'active')
            ->where(fn ($q) => $q->whereNotNull('member_no')->orWhereIn('id', $holders));

        $districts = collect(Branch::pluck('district'))
            ->merge(Committee::where('level', 'district')->pluck('district'))
            ->merge((clone $members)->whereNotNull('district')->pluck('district'))
            ->map(fn ($d) => mb_strtolower(trim((string) $d)))
            ->reject(fn ($d) => $d === '' || $d === 'overseas')
            ->unique();

        return ['data' => ['members' => $members->count(), 'districts' => $districts->count()]];
    }
}
