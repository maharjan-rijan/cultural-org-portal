<?php

namespace App\Support;

/**
 * The organization charter as roles and permissions. Mirrors src/config/permissions.js in the React app.
 * The API is the real security boundary. super-admin always passes (see Gate::before).
 * Branch rules (a branch officer only sees their own branch) are applied separately by App\Support\Access.
 *
 *   System ........ super-admin, admin
 *   Central committee (see every branch): chairperson, vice-chairperson, general-secretary, secretary,
 *                   treasurer, executive-member
 *   Branch committee (own branch only):   branch-chairperson, branch-secretary, branch-treasurer, membership-officer
 *   Everyone else . member
 */
final class Permissions
{
    public const SYSTEM_ROLES = ['super-admin', 'admin'];

    public const CENTRAL_ROLES = ['chairperson', 'vice-chairperson', 'general-secretary', 'secretary', 'treasurer', 'executive-member'];

    public const BRANCH_ROLES = ['branch-chairperson', 'branch-secretary', 'branch-treasurer', 'membership-officer'];

    public const STAFF_ROLES = [
        'super-admin', 'admin',
        'chairperson', 'vice-chairperson', 'general-secretary', 'secretary', 'treasurer', 'executive-member',
        'branch-chairperson', 'branch-secretary', 'branch-treasurer', 'membership-officer',
    ];

    /** Every role the system knows, staff first. */
    public const ROLES = [...self::STAFF_ROLES, 'member'];

    /** Display names (the React app has the same list in src/config/permissions.js). */
    public const LABELS = [
        'super-admin' => 'Super admin', 'admin' => 'Admin',
        'chairperson' => 'Chairperson', 'vice-chairperson' => 'Vice-chairperson', 'general-secretary' => 'General secretary',
        'secretary' => 'Secretary', 'treasurer' => 'Treasurer', 'executive-member' => 'Executive member',
        'branch-chairperson' => 'Branch chairperson', 'branch-secretary' => 'Branch secretary', 'branch-treasurer' => 'Branch treasurer',
        'membership-officer' => 'Membership officer', 'member' => 'Member',
    ];

    /** @return array<string, string[]> */
    public static function map(): array
    {
        return [
            'admin.access'         => self::STAFF_ROLES,
            'member.access'        => ['member', ...self::STAFF_ROLES],

            // General membership applications. The secretary of the chosen branch reviews, schedules the
            // interview and approves / rejects (so may the branch chairperson and membership officer). Others only review.
            'applications.review'   => ['admin', 'chairperson', 'general-secretary', 'branch-chairperson', 'branch-secretary', 'membership-officer'],
            'applications.schedule' => ['branch-chairperson', 'branch-secretary', 'membership-officer'],
            'applications.decide'   => ['branch-chairperson', 'branch-secretary', 'membership-officer'],

            // Member list: the central committee sees everyone, a branch committee only their branch.
            'members.view'         => ['admin', ...self::CENTRAL_ROLES, ...self::BRANCH_ROLES],
            'members.manage'       => ['admin', 'chairperson', 'general-secretary', 'branch-chairperson'],   // suspend / reactivate

            // Positions (organizer, office manager, advisor, executive): the branch chairperson nominates,
            // the central committee decides.
            'positions.review'     => ['admin', 'chairperson', 'general-secretary', 'branch-chairperson'],
            'positions.nominate'   => ['branch-chairperson'],
            'positions.manage'     => ['admin', 'chairperson', 'general-secretary'],                          // approve / reject / appoint / end

            // Executive member application: a member applies, the secretary of the central committee interviews and decides.
            'executive.apply'                  => ['member'],
            'executive-applications.review'    => ['admin', 'chairperson', 'vice-chairperson', 'general-secretary', 'secretary'],
            'executive-applications.schedule'  => ['secretary'],
            'executive-applications.decide'    => ['secretary'],

            // Culture, News and Gallery screens: anyone who may create, update, delete or publish in those modules
            // (see Rbac). What each role may do inside is checked per action with news.create, news.publish and so on.
            'content.manage'       => Rbac::contentRoles(),

            // About us page text. Nobody is listed on purpose: only the super admin passes.
            'about.manage'         => [],

            'membership-form.manage' => ['chairperson'], // open / close the public membership form (super admin always passes)
            'privacy.manage'       => ['admin'],        // privacy policy text (super admin always passes)
            'downloads.manage'     => ['secretary'],    // PDF forms for the public Downloads page: central committee secretary (not the branch secretary)

            'branch.update'        => ['admin', 'chairperson', 'branch-chairperson'],                         // branch chairperson: own branch only
            'posts.manage'         => ['admin', 'general-secretary', 'secretary'],
            'events.manage'        => ['admin', 'general-secretary', 'secretary'],   // old name; the matrix names are events.create / events.publish ...
            'organization.manage'  => ['admin', 'chairperson', 'general-secretary'],
            'users.manage'         => ['admin'],
            'settings.manage'      => ['admin'],

            // The RBAC matrix: "<module>.<create|read|update|delete|publish>"
            ...Rbac::map(),
        ];
    }

    /** @param string[] $roles @return string[] */
    public static function forRoles(array $roles): array
    {
        if (in_array('super-admin', $roles, true)) {
            return array_keys(self::map());
        }

        return array_keys(array_filter(self::map(), fn (array $allowed) => array_intersect($allowed, $roles) !== []));
    }
}
