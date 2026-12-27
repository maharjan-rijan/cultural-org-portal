// Role -> permission map used by the UI. Mirrors app/Support/Permissions.php in Laravel.
// The API enforces the same rules; hiding a button here is only a convenience, never the security.
import {
  CONTENT_ROLES,
  MATRIX_ASSIGN,
  MATRIX_OVERRIDES,
  MATRIX_PERMISSIONS,
  MATRIX_PROFILES,
  ROLE_LETTERS,
} from "@/config/rbac";

export const SYSTEM_ROLES = ["super-admin", "admin"];
export const CENTRAL_ROLES = [
  "chairperson",
  "vice-chairperson",
  "general-secretary",
  "secretary",
  "treasurer",
  "executive-member",
];
export const BRANCH_ROLES = [
  "branch-chairperson",
  "branch-secretary",
  "branch-treasurer",
  "membership-officer",
];
export const STAFF_ROLES = [...SYSTEM_ROLES, ...CENTRAL_ROLES, ...BRANCH_ROLES];

export const ROLE_LABELS = {
  "super-admin": "Super admin",
  admin: "Admin",
  chairperson: "Chairperson",
  "vice-chairperson": "Vice-chairperson",
  "general-secretary": "General secretary",
  secretary: "Secretary",
  treasurer: "Treasurer",
  "executive-member": "Executive member",
  "branch-chairperson": "Branch chairperson",
  "branch-secretary": "Branch secretary",
  "branch-treasurer": "Branch treasurer",
  "membership-officer": "Membership officer",
  member: "Member",
};

const PERMISSIONS = {
  "admin.access": STAFF_ROLES,
  "member.access": ["member", ...STAFF_ROLES],

  // General membership applications: the membership officer of the chosen branch schedules the interview
  // and approves / rejects (so may the branch chairperson). Others only review.
  "applications.review": [
    "admin",
    "chairperson",
    "general-secretary",
    "branch-chairperson",
    "branch-secretary",
    "membership-officer",
  ],
  "applications.schedule": [
    "branch-chairperson",
    "branch-secretary",
    "membership-officer",
  ],
  "applications.decide": ["branch-chairperson", "membership-officer"],

  // Members list: central committee sees everyone, a branch committee only their branch.
  "members.view": ["admin", ...CENTRAL_ROLES, ...BRANCH_ROLES],
  "members.manage": [
    "admin",
    "chairperson",
    "general-secretary",
    "branch-chairperson",
  ],

  // Organizers, office managers, advisors, executive members: the branch chairperson nominates, the central committee decides.
  "positions.review": [
    "admin",
    "chairperson",
    "general-secretary",
    "branch-chairperson",
  ],
  "positions.nominate": ["branch-chairperson"],
  "positions.manage": ["admin", "chairperson", "general-secretary"],

  // Executive member application: a member applies, the secretary of the central committee interviews and decides.
  "executive.apply": ["member"],
  "executive-applications.review": [
    "admin",
    "chairperson",
    "vice-chairperson",
    "general-secretary",
    "secretary",
  ],
  "executive-applications.schedule": ["secretary"],
  "executive-applications.decide": ["secretary"],

  // Culture, News and Gallery screens: anyone who may create, update, delete or publish there (RBAC matrix).
  "content.manage": CONTENT_ROLES,

  // About us page text: nobody is listed, so only the super admin passes.
  "about.manage": [],

  // Privacy policy text (admin; the super admin always passes) and PDF forms (central committee secretary).
  "privacy.manage": ["admin"],
  "downloads.manage": ["secretary"],
  "membership-form.manage": ["chairperson"],

  "branch.update": ["admin", "chairperson", "branch-chairperson"],
  "posts.manage": ["admin", "general-secretary", "secretary"],
  "events.manage": ["admin", "general-secretary", "secretary"],
  "organization.manage": ["admin", "chairperson", "general-secretary"],
  "users.manage": ["admin"],
  "settings.manage": ["admin"],

  // The RBAC matrix: "<module>.<create|read|update|delete|publish>" (generated in config/rbac.js).
  ...MATRIX_PERMISSIONS,
};

/** Central committee and admins work across every branch; branch committees only see their own. */
export const seesAllBranches = (user) =>
  (user?.roles ?? []).some(
    (r) => SYSTEM_ROLES.includes(r) || CENTRAL_ROLES.includes(r),
  );

/** A general member who holds no office. Only this person sees the executive application and the member form links. */
export const isPlainMember = (user) => {
  const roles = user?.roles ?? [];
  return (
    roles.includes("member") && !roles.some((r) => STAFF_ROLES.includes(r))
  );
};

/** can(user, 'positions.manage'). Super admin passes every check. */
export function can(user, permission) {
  const roles = user?.roles ?? [];
  if (roles.includes("super-admin")) return true;
  return roles.some((r) => PERMISSIONS[permission]?.includes(r));
}

export const roleLabel = (user) =>
  (user?.roles ?? []).map((r) => ROLE_LABELS[r] ?? r).join(", ") || "Member";

/**
 * How far a role's reading of a module reaches, from the matrix:
 *   "all" every record, "branch" the own branch only, "self" only their own, "none".
 * Used by the finance screens, which are frontend-only for now.
 */
export function scopeOf(user, module) {
  const roles = user?.roles ?? [];
  if (roles.includes("super-admin")) return "all";
  // A role reads beyond its own records only through a profile of its own (not the base Member profile).
  const reads = (r) => {
    const own =
      MATRIX_OVERRIDES[r]?.[module] ??
      (MATRIX_ASSIGN[r] ?? [])
        .map((p) => MATRIX_PROFILES[p][module] ?? "")
        .join("");
    return own.includes("R");
  };
  const wide = roles.filter(reads);
  if (wide.some((r) => !BRANCH_ROLES.includes(r))) return "all";
  if (wide.length) return "branch";
  return roles.some((r) => (ROLE_LETTERS[r]?.[module] ?? "").includes("R"))
    ? "self"
    : "none";
}
