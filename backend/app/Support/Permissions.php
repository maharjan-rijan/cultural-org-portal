<?php

namespace App\Support;

/**
 * Role -> permission map. Mirrors src/config/permissions.js in the React app.
 * The API is the real security boundary. super-admin always passes (see Gate::before).
 * Branch rules (a branch admin only sees their own branch) are applied separately by App\Support\Access.
 */
final class Permissions
{
    public const STAFF_ROLES = [
        'super-admin',
        'admin',
        'content-editor',
        'reviewer',
        'event-manager',
        'membership-officer',
        'chapter-admin',
    ];

    /** @return array<string, string[]> */
    public static function map(): array
    {
        return [
            'admin.access'         => self::STAFF_ROLES,
            'member.access'        => ['member', ...self::STAFF_ROLES],

            // General membership applications. The membership officer of the chosen branch schedules the
            // interview and approves / rejects (a branch admin may too). Admins only review.
            'applications.review'   => ['admin', 'membership-officer', 'chapter-admin'],
            'applications.schedule' => ['membership-officer', 'chapter-admin'],
            'applications.decide'   => ['membership-officer', 'chapter-admin'],

            // Member list: admins see everyone, a branch admin only their branch.
            'members.view'         => ['admin', 'membership-officer', 'chapter-admin', 'event-manager'],
            'members.manage'       => ['admin', 'chapter-admin'],      // suspend / reactivate

            // Positions (organizer, office manager, advisor, executive): branch admins nominate, admins decide.
            'positions.review'     => ['admin', 'chapter-admin'],
            'positions.nominate'   => ['chapter-admin'],
            'positions.manage'     => ['admin'],                        // approve / reject / appoint / end

            'branch.update'        => ['admin', 'chapter-admin'],       // a branch admin: own branch only
            'posts.manage'         => ['admin', 'content-editor', 'reviewer'],
            'events.manage'        => ['admin', 'event-manager'],
            'organization.manage'  => ['admin'],
            'users.manage'         => ['admin'],
            'settings.manage'      => ['admin'],
        ];
    }

    /** @param string[] $roles @return string[] */
    public static function forRoles(array $roles): array
    {
        if (in_array('super-admin', $roles, true)) {
            return array_keys(self::map());
        }

        return array_keys(array_filter(self::map(), fn(array $allowed) => array_intersect($allowed, $roles) !== []));
    }
}
