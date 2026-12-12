<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * Which branches may this staff member see?
 *   super-admin, admin, event-manager                      -> every branch
 *   chapter-admin, membership-officer                      -> only their own branch (users.branch_id)
 *   everyone else                                          -> nothing
 */
final class Access
{
    private const ALL_BRANCHES = ['super-admin', 'admin', 'event-manager'];
    private const ONE_BRANCH = ['chapter-admin', 'membership-officer'];

    public static function seesAllBranches(User $user): bool
    {
        return $user->hasAnyRole(self::ALL_BRANCHES);
    }

    /** null = no limit, an id = that branch only, 0 = no branch at all. */
    public static function branchId(User $user): ?int
    {
        if (self::seesAllBranches($user)) {
            return null;
        }

        return $user->hasAnyRole(self::ONE_BRANCH) ? ($user->branch_id ?? 0) : 0;
    }

    public static function scope(Builder $query, User $user, string $column = 'branch_id'): Builder
    {
        $branch = self::branchId($user);

        return $branch === null ? $query : $query->where($column, $branch); // where(col, 0) matches nothing
    }

    public static function canAccessBranch(User $user, ?int $branchId): bool
    {
        $allowed = self::branchId($user);

        return $allowed === null || ($allowed !== 0 && $allowed === $branchId);
    }
}
