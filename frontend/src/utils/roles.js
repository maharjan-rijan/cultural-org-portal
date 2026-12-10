const STAFF_ROLES = [
  'super-admin', 'admin', 'content-editor', 'reviewer',
  'event-manager', 'membership-officer', 'finance-officer', 'chapter-admin',
]

/** Where to send a user right after login. */
export function homeFor(user) {
  const roles = user?.roles ?? []
  return roles.some((r) => STAFF_ROLES.includes(r)) ? '/admin' : '/member'
}
