import { STAFF_ROLES } from '@/config/permissions'

/** Where to send a user right after login. */
export function homeFor(user) {
  const roles = user?.roles ?? []
  return roles.some((r) => STAFF_ROLES.includes(r)) ? '/admin' : '/member'
}
