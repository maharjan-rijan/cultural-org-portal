// Role -> permission map used by the UI. Mirrors app/Support/Permissions.php in Laravel.
// The API enforces the same rules; hiding a button here is only a convenience, never the security.
export const STAFF_ROLES = [
  "super-admin",
  "admin",
  "content-editor",
  "reviewer",
  "event-manager",
  "membership-officer",
  "chapter-admin",
];

export const ROLE_LABELS = {
  "super-admin": "Super admin",
  admin: "Admin",
  "content-editor": "Content editor",
  reviewer: "Reviewer",
  "event-manager": "Event manager",
  "membership-officer": "Membership officer",
  "chapter-admin": "Branch admin",
  member: "Member",
};

const PERMISSIONS = {
  "admin.access": STAFF_ROLES,
  "member.access": ["member", ...STAFF_ROLES],

  // General membership applications: the membership officer of the chosen branch schedules the interview
  // and approves / rejects (a branch admin may too). An admin only reviews.
  "applications.review": ["admin", "membership-officer", "chapter-admin"],
  "applications.schedule": ["membership-officer", "chapter-admin"],
  "applications.decide": ["membership-officer", "chapter-admin"],

  // Members list: admins see everyone, a branch admin only their branch.
  "members.view": [
    "admin",
    "membership-officer",
    "chapter-admin",
    "event-manager",
  ],
  "members.manage": ["admin", "chapter-admin"],

  // Organizers, office managers, advisors, executive members: a branch admin nominates, an admin decides.
  "positions.review": ["admin", "chapter-admin"],
  "positions.nominate": ["chapter-admin"],
  "positions.manage": ["admin"],

  "branch.update": ["admin", "chapter-admin"],
  "posts.manage": ["admin", "content-editor", "reviewer"],
  "events.manage": ["admin", "event-manager"],
  "organization.manage": ["admin"],
  "users.manage": ["admin"],
  "settings.manage": ["admin"],
};

/** can(user, 'positions.manage'). Super admin passes every check. */
export function can(user, permission) {
  const roles = user?.roles ?? [];
  if (roles.includes("super-admin")) return true;
  return roles.some((r) => PERMISSIONS[permission]?.includes(r));
}

export const roleLabel = (user) =>
  (user?.roles ?? []).map((r) => ROLE_LABELS[r] ?? r).join(", ") || "Member";
