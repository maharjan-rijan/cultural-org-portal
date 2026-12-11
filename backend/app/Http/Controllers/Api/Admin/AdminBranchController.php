<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\BranchResource;
use App\Models\Branch;
use App\Support\Access;
use Illuminate\Http\Request;

class AdminBranchController extends Controller
{
    /** GET /admin/branches   admin: all branches; branch admin: only their own */
    public function index(Request $request)
    {
        return BranchResource::collection(Access::scope(Branch::query(), $request->user(), 'id')->orderBy('name')->get());
    }

    /** PUT /admin/branches/{branch}   contact details only (the name and province are set by an admin elsewhere) */
    public function update(Request $request, Branch $branch): BranchResource
    {
        abort_unless(Access::canAccessBranch($request->user(), $branch->id), 403, 'You can only edit your own branch.');

        $branch->update($request->validate([
            'address'        => ['nullable', 'string', 'max:255'],
            'contact_person' => ['nullable', 'string', 'max:120'],
            'phone'          => ['nullable', 'string', 'max:20'],
            'email'          => ['nullable', 'email', 'max:190'],
        ]));

        return new BranchResource($branch);
    }
}
