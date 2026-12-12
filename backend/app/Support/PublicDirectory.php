<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Collection;

/** What the public website may show about office holders: name, position, photo. Never an e-mail or phone number. */
final class PublicDirectory
{
    /**
     * Active people holding one of $roles (listed in $roles order, then by name), optionally limited to some branches.
     *
     * @param  string[]  $roles
     * @param  int[]|null  $branchIds
     * @return Collection<int, array{user: User, role: string}>
     */
    public static function holders(array $roles, ?array $branchIds = null): Collection
    {
        return User::role($roles)
            ->where('status', 'active')
            ->when($branchIds !== null, fn ($q) => $q->whereIn('branch_id', $branchIds))
            ->with('roles')
            ->get()
            ->map(fn (User $u) => ['user' => $u, 'role' => collect($roles)->first(fn ($r) => $u->hasRole($r))])
            ->sort(fn ($a, $b) => [array_search($a['role'], $roles), $a['user']->name] <=> [array_search($b['role'], $roles), $b['user']->name])
            ->values();
    }

    /** @return array{id: int, name: string, position: string, photo: ?string} */
    public static function person(User $user, string $position): array
    {
        return [
            'id'       => $user->id,
            'name'     => $user->name,
            'position' => $position,
            'photo'    => $user->avatar_path ? url('storage/'.$user->avatar_path) : null,
        ];
    }
}
