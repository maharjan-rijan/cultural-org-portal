import { useAuth } from '@/store/AuthContext'
import { isPlainMember } from '@/config/permissions'

/**
 * Which application form the public site offers to this visitor:
 *   not signed in         -> the general membership form
 *   general member        -> the executive application
 *   any other role        -> nothing (they are already office bearers or staff)
 */
export function useJoinLink() {
  const { user, isAuthenticated } = useAuth()
  if (!isAuthenticated) return { to: '/membership/apply', label: 'Become a member', short: 'Membership form', key: 'membershipForm', kind: 'general' }
  if (isPlainMember(user)) return { to: '/membership/apply/executive', label: 'Apply as executive member', short: 'Executive application', key: 'executiveForm', kind: 'executive' }
  return null
}
