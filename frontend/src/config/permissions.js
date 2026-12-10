// Role -> permission map used by the UI. The Laravel API must enforce the same rules (policies / gates);
// hiding a button in React is only a convenience, never the security.
export const STAFF_ROLES = [
  'super-admin', 'admin', 'content-editor', 'reviewer',
  'event-manager', 'membership-officer', 'finance-officer', 'chapter-admin',
]

export const ROLE_LABELS = {
  'super-admin': 'Super admin', admin: 'Admin', 'content-editor': 'Content editor', reviewer: 'Reviewer',
  'event-manager': 'Event manager', 'membership-officer': 'Membership officer',
  'finance-officer': 'Finance officer', 'chapter-admin': 'Branch admin', member: 'Member',
}

const PERMISSIONS = {
  'admin.access': STAFF_ROLES,
  'member.access': ['member', ...STAFF_ROLES],
  'applications.manage': ['admin', 'membership-officer', 'chapter-admin'],
  'members.view': ['admin', 'membership-officer', 'chapter-admin', 'finance-officer', 'event-manager'],
  'posts.manage': ['admin', 'content-editor', 'reviewer'],
  'payments.view': ['admin', 'finance-officer'],
  'users.manage': ['admin'],
}

/** can(user, 'payments.view'). Super admin passes every check. */
export function can(user, permission) {
  const roles = user?.roles ?? []
  if (roles.includes('super-admin')) return true
  return roles.some((r) => PERMISSIONS[permission]?.includes(r))
}

export const roleLabel = (user) => (user?.roles ?? []).map((r) => ROLE_LABELS[r] ?? r).join(', ') || 'Member'
