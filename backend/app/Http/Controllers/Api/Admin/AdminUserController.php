<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;

class AdminUserController extends Controller
{
    private const BRANCH_ROLES = ['membership-officer', 'chapter-admin'];

    /** GET /admin/users?q=&role=   The signed-in user is never in the list. */
    public function index(Request $request): AnonymousResourceCollection
    {
        $users = User::query()
            ->whereKeyNot($request->user()->id)
            ->with('roles')
            ->when($request->query('q'), fn($q, $term) => $q->where(fn($w) => $w
                ->where('name', 'like', "%{$term}%")
                ->orWhere('email', 'like', "%{$term}%")
                ->orWhere('phone', 'like', "%{$term}%")))
            ->when($request->query('role'), fn($q, $role) => $q->role($role))
            ->orderBy('name')
            ->paginate(20);

        return UserResource::collection($users);
    }

    /** POST /admin/users { name, email, phone, role }  -> creates a staff account and emails a "set your password" link */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'  => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email', 'max:190', 'unique:users,email'],
            'phone' => ['nullable', 'regex:/^9[678]\d{8}$/', 'unique:users,phone'],
            'role'  => ['required', Rule::in($this->assignableRoles($request->user()))],
            // A membership officer or branch admin works for one branch, so the branch is required for them.
            'branch_id' => [Rule::requiredIf(in_array($request->input('role'), self::BRANCH_ROLES, true)), 'nullable', 'integer', 'exists:branches,id'],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => mb_strtolower($data['email']),
            'phone' => $data['phone'] ?? null,
            'password' => Str::random(40), // nobody knows it; the person sets their own through the reset link
        ]);
        $user->forceFill(['email_verified_at' => now(), 'status' => 'active', 'branch_id' => $data['branch_id'] ?? null])->save();
        $user->syncRoles([$data['role']]);
        $user->issueMembership(); // staff get a membership ID card as well

        Password::sendResetLink(['email' => $user->email]);

        return response()->json(['user' => new UserResource($user->load('roles'))], 201);
    }

    /** PATCH /admin/users/{user}/status { status: active|suspended } */
    public function setStatus(Request $request, User $user): JsonResponse
    {
        $this->guardTarget($request, $user);
        $data = $request->validate(['status' => ['required', Rule::in(['active', 'suspended'])]]);

        $user->forceFill(['status' => $data['status']])->save();
        if ($data['status'] === 'suspended') {
            $user->tokens()->delete(); // sign them out now
        }

        return response()->json(['user' => new UserResource($user->load('roles'))]);
    }

    /** PUT /admin/users/{user}/roles { roles: ['content-editor'] } */
    public function setRoles(Request $request, User $user): JsonResponse
    {
        $this->guardTarget($request, $user);
        $data = $request->validate([
            'roles'   => ['required', 'array', 'min:1'],
            'roles.*' => ['string', Rule::in($this->assignableRoles($request->user()))],
            'branch_id' => ['nullable', 'integer', 'exists:branches,id'],
        ]);

        if (array_intersect($data['roles'], self::BRANCH_ROLES) && ! ($data['branch_id'] ?? $user->branch_id)) {
            abort(422, 'Choose a branch for a membership officer or branch admin.');
        }

        if (isset($data['branch_id'])) {
            $user->forceFill(['branch_id' => $data['branch_id']])->save();
        }
        $user->syncRoles($data['roles']);
        $user->issueMembership();

        return response()->json(['user' => new UserResource($user->load('roles'))]);
    }

    /** Admins may assign every role except super-admin; only a super-admin can hand that one out. */
    private function assignableRoles(User $actor): array
    {
        $roles = Role::pluck('name')->all();

        return $actor->hasRole('super-admin') ? $roles : array_values(array_diff($roles, ['super-admin']));
    }

    /** Nobody edits themselves here, and only a super-admin may touch a super-admin. */
    private function guardTarget(Request $request, User $target): void
    {
        abort_if($target->is($request->user()), 403, 'You cannot change your own account here.');
        abort_if($target->hasRole('super-admin') && ! $request->user()->hasRole('super-admin'), 403, 'Only a super admin can change a super admin.');
    }
}
