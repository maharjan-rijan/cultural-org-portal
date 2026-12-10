<?php

namespace App\Support;

/**
 * Role -> permission map. Mirrors src/config/permissions.js in the React app.
 * The API is the real security boundary: every protected route uses  ->middleware('can:<permission>').
 */
final class Permissions
{
    public const STAFF_ROLES = [
        'super-admin', 'admin', 'content-editor', 'reviewer',
        'event-manager', 'membership-officer', 'finance-officer', 'chapter-admin',
    ];

    /** @return array<string, string[]> permission => roles allowed (super-admin always passes, see Gate::before) */
    public static function map(): array
    {
        return [
            'admin.access'         => self::STAFF_ROLES,
            'member.access'        => ['member', ...self::STAFF_ROLES],
            'applications.manage'  => ['admin', 'membership-officer', 'chapter-admin'],
            'members.view'         => ['admin', 'membership-officer', 'chapter-admin', 'finance-officer', 'event-manager'],
            'posts.manage'         => ['admin', 'content-editor', 'reviewer'],
            'payments.view'        => ['admin', 'finance-officer'],
            'users.manage'         => ['admin'],
        ];
    }

    /** @param string[] $roles @return string[] */
    public static function forRoles(array $roles): array
    {
        if (in_array('super-admin', $roles, true)) {
            return array_keys(self::map());
        }

        return array_keys(array_filter(
            self::map(),
            fn (array $allowed) => array_intersect($allowed, $roles) !== [],
        ));
    }
}
