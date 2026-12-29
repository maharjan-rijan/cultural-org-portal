<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\Access;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** CSV of the members the user may see (a branch role: own branch only). Same filters as the member list. */
class AdminMemberExportController extends Controller
{
    /** Stops spreadsheet formulas: a cell that starts with = + - @ is shown as text. */
    private function cell(?string $v): string
    {
        $v = (string) $v;

        return $v !== '' && str_contains('=+-@', $v[0]) ? "'".$v : $v;
    }

    /** GET /admin/members/export?q=&status=&branch_id= */
    public function __invoke(Request $request): StreamedResponse
    {
        $query = Access::scope(User::query()->whereNotNull('member_no'), $request->user())->with('branch');
        if (in_array($request->query('status'), ['active', 'suspended'], true)) {
            $query->where('status', $request->query('status'));
        }
        if ($request->filled('branch_id')) {
            $query->where('branch_id', (int) $request->query('branch_id'));
        }
        if ($q = trim((string) $request->query('q'))) {
            $query->where(fn ($w) => $w->where('name', 'like', "%{$q}%")->orWhere('email', 'like', "%{$q}%")->orWhere('member_no', 'like', "%{$q}%"));
        }

        return response()->streamDownload(function () use ($query) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // so Excel reads Nepali names correctly
            fputcsv($out, ['Member no', 'Name', 'Email', 'Phone', 'Branch', 'Province', 'District', 'Municipality', 'Status', 'Member since', 'Expires']);
            $query->orderBy('name')->chunk(500, function ($rows) use ($out) {
                foreach ($rows as $u) {
                    fputcsv($out, array_map([$this, 'cell'], [
                        $u->member_no, $u->name, $u->email, $u->phone, $u->branch?->name, $u->province, $u->district, $u->municipality,
                        $u->status, $u->member_since?->toDateString(), $u->membership_expires_at?->toDateString(),
                    ]));
                }
            });
            fclose($out);
        }, 'members-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
