import { Outlet } from 'react-router-dom'
import { useAuth } from '@/store/AuthContext'
import { isPlainMember } from '@/config/permissions'
import ForbiddenPage from '@/pages/NotFoundPage'

/** Inside RequirePermission (so the person is signed in). Only a general member passes: the super admin and office bearers do not. */
export default function RequirePlainMember() {
  const { user } = useAuth()
  return isPlainMember(user) ? <Outlet /> : <ForbiddenPage />
}
