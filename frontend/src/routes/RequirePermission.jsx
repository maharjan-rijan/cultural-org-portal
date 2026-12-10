import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/store/AuthContext'
import { can } from '@/config/permissions'
import ForbiddenPage from '@/pages/ForbiddenPage'

/** Layout route guard: signed in + allowed. <RequirePermission permission="admin.access" /> */
export default function RequirePermission({ permission }) {
  const { user, ready, isAuthenticated } = useAuth()
  const location = useLocation()

  if (!ready) return <div role="status" className="grid min-h-screen place-items-center text-muted">Loading...</div>
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />
  if (!can(user, permission)) return <ForbiddenPage />
  return <Outlet />
}
