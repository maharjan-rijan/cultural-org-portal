<?php

namespace App\Support;

/**
 * The Role-Based Access Control matrix (C create, R read, U update, D delete, P publish/approve).
 *
 * Columns are modules, rows are PROFILES (the matrix rows). Each charter role is given one or more
 * profiles in ASSIGN, so "who does what" is one table to read and one table to change.
 * Permission names are "<module>.<create|read|update|delete|publish>", for example news.publish.
 *
 * Scope is not stored here: a branch role only ever touches its own branch (App\Support\Access),
 * and the Member profile reads only their own records (fees, profile).
 * src/config/rbac.js is generated from this file (see rbac.json export in the README of this change).
 */
final class Rbac
{
    public const MODULES = [
        'users' => 'Users and roles', 'pages' => 'Pages (CMS)', 'news' => 'News', 'events' => 'Events',
        'gallery' => 'Gallery and media', 'documents' => 'Documents', 'members' => 'Members',
        'fees' => 'Membership fees', 'donations' => 'Donations', 'messages' => 'Messages',
        'settings' => 'Site settings', 'audit' => 'Audit log',
    ];

    public const ACTIONS = ['C' => 'create', 'R' => 'read', 'U' => 'update', 'D' => 'delete', 'P' => 'publish'];

    /** Matrix rows. A missing module means "-" (no access). */
    public const PROFILES = [
        'super-admin'        => ['users' => 'CRUDP', 'pages' => 'CRUDP', 'news' => 'CRUDP', 'events' => 'CRUDP', 'gallery' => 'CRUDP', 'documents' => 'CRUDP', 'members' => 'CRUDP', 'fees' => 'CRUDP', 'donations' => 'CRUDP', 'messages' => 'CRUDP', 'settings' => 'CRUDP', 'audit' => 'CRUDP'],
        'admin'              => ['users' => 'CRUD', 'pages' => 'CRUD', 'news' => 'CRUDP', 'events' => 'CRUDP', 'gallery' => 'CRUDP', 'documents' => 'CRUDP', 'members' => 'CRUD', 'fees' => 'R', 'donations' => 'R', 'messages' => 'CRUD', 'settings' => 'RU', 'audit' => 'R'],
        'content-editor'     => ['pages' => 'CRU', 'news' => 'CRU', 'events' => 'CRU', 'gallery' => 'CRU', 'documents' => 'CRU'],
        'content-publisher'  => ['pages' => 'RP', 'news' => 'RP', 'events' => 'RP', 'gallery' => 'RP', 'documents' => 'RP'],
        'event-manager'      => ['news' => 'R', 'events' => 'CRUD', 'gallery' => 'CRU', 'documents' => 'R', 'members' => 'R', 'messages' => 'R'],
        'membership-officer' => ['users' => 'R', 'members' => 'CRUP', 'fees' => 'RU', 'messages' => 'R'],
        'finance-officer'    => ['documents' => 'R', 'members' => 'R', 'fees' => 'CRUD', 'donations' => 'CRUD', 'audit' => 'R'],
        'branch-admin'       => ['users' => 'R', 'news' => 'CR', 'events' => 'CRU', 'gallery' => 'CRU', 'documents' => 'R', 'members' => 'CRU', 'fees' => 'R', 'messages' => 'R'],   // own branch only
        'member'             => ['news' => 'R', 'events' => 'R', 'gallery' => 'R', 'documents' => 'R', 'members' => 'R', 'fees' => 'R', 'donations' => 'C', 'messages' => 'C'],       // members: self (update own profile); fees: own only
    ];

    /** Which profiles each charter role holds. Everybody who is signed in also holds the Member profile. */
    public const ASSIGN = [
        'super-admin'        => ['super-admin'],
        'admin'              => ['admin'],
        'general-secretary'  => ['admin'],              // the organization's secretary; see OVERRIDES
        'chairperson'        => ['content-publisher'],
        'vice-chairperson'   => ['content-publisher', 'event-manager'],
        'secretary'          => ['content-editor'],
        'treasurer'          => ['finance-officer'],
        'executive-member'   => [],
        'branch-chairperson' => ['branch-admin'],
        'branch-secretary'   => ['content-editor'],     // own branch only
        'branch-treasurer'   => ['finance-officer'],    // own branch only
        'membership-officer' => ['membership-officer'],
        'member'             => [],
    ];

    /** Changes to a role's profile: module => letters. The general secretary reads users and settings but does not assign roles. */
    public const OVERRIDES = [
        'general-secretary' => ['users' => 'R', 'settings' => 'R'],
    ];

    /** What each role is responsible for, in words (shown on the Roles and access page). */
    public const RESPONSIBILITIES = [
        'super-admin'        => 'Technical owner. Full control of every module, including site settings, roles and the audit log.',
        'admin'              => 'Runs the organization site: users, pages, news, events, gallery, documents, members and messages. Reads fees and donations.',
        'general-secretary'  => 'Organization secretary. Same working access as admin, but reads (does not assign) users and settings.',
        'chairperson'        => 'Reviews and publishes pages, news, events, gallery and documents prepared by editors.',
        'vice-chairperson'   => 'Publishes content like the chairperson and manages events and the gallery.',
        'secretary'          => 'Central content editor: writes and edits pages, news, events, gallery and documents. Decides executive applications.',
        'treasurer'          => 'Finance officer: records and manages membership fees and donations. Reads members and the audit log.',
        'executive-member'   => 'Member of the executive: member access plus the full member list.',
        'branch-chairperson' => 'Runs the branch: reads users, writes news, manages branch events and gallery, edits branch members, reads fees.',
        'branch-secretary'   => 'Branch content editor: writes and edits content for the branch.',
        'branch-treasurer'   => 'Branch finance officer: records fees and donations for the branch.',
        'membership-officer' => 'Handles applications and members of the branch: creates, edits and approves members, updates fees.',
        'member'             => 'Reads news, events, gallery and documents, updates their own profile, sees their own fees, donates and sends messages.',
    ];

    /** @return array<string, string> module => letters, for one role (profiles merged, then overrides). */
    public static function lettersFor(string $role): array
    {
        $out = [];
        $profiles = $role === 'super-admin' ? ['super-admin'] : [...(self::ASSIGN[$role] ?? []), 'member'];
        foreach ($profiles as $p) {
            foreach (self::PROFILES[$p] as $module => $letters) {
                $out[$module] = self::merge($out[$module] ?? '', $letters);
            }
        }
        foreach (self::OVERRIDES[$role] ?? [] as $module => $letters) {
            $out[$module] = $letters;
        }

        return $out;
    }

    private static function merge(string $a, string $b): string
    {
        return implode('', array_filter(array_keys(self::ACTIONS), fn ($l) => str_contains($a, $l) || str_contains($b, $l)));
    }

    /** @return array<string, string[]> "news.publish" => [roles]. Merged into Permissions::map(). */
    public static function map(): array
    {
        $map = [];
        foreach (array_keys(self::MODULES) as $module) {
            foreach (self::ACTIONS as $letter => $action) {
                $map["$module.$action"] = [];
            }
        }
        foreach (Permissions::ROLES as $role) {
            foreach (self::lettersFor($role) as $module => $letters) {
                foreach (str_split($letters) as $letter) {
                    $map["$module.".self::ACTIONS[$letter]][] = $role;
                }
            }
        }

        // "<module>.review": roles that read records beyond their own (a screen for staff, not the Member self view).
        foreach (array_keys(self::MODULES) as $module) {
            $map["$module.review"] = [];
            foreach (Permissions::ROLES as $role) {
                $own = self::OVERRIDES[$role][$module] ?? implode('', array_map(fn ($p) => self::PROFILES[$p][$module] ?? '', self::ASSIGN[$role] ?? []));
                if ($role === 'super-admin' || str_contains($own, 'R')) {
                    $map["$module.review"][] = $role;
                }
            }
        }

        return $map;
    }

    /** Roles that may do anything with Culture (pages), News or Gallery: create, update, delete or publish. */
    public static function contentRoles(): array
    {
        $roles = [];
        foreach (Permissions::ROLES as $role) {
            foreach (['pages', 'news', 'gallery'] as $module) {
                if (array_intersect(str_split(self::lettersFor($role)[$module] ?? ''), ['C', 'U', 'D', 'P'])) {
                    $roles[] = $role;
                    break;
                }
            }
        }

        return $roles;
    }

    /** Culture pages belong to the Pages module. */
    public const CONTENT_MODULE = ['culture' => 'pages', 'news' => 'news', 'gallery' => 'gallery'];
}
