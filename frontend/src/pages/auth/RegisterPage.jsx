import { Link, Navigate } from 'react-router-dom'
import SeoHead from '../../components/common/SeoHead'
import { useAuth } from '../../hooks/useAuth'
import { homeFor } from '../../utils/roles'
import RegisterForm from '../../features/auth/components/RegisterForm'

export default function RegisterPage() {
  const { user } = useAuth()
  if (user) return <Navigate to={homeFor(user)} replace />

  return (
    <div className="flex flex-col gap-7">
      <SeoHead title="Create account" />
      <header className="flex flex-col gap-1.5">
        <h1 className="font-head text-[32px] font-bold leading-tight">Create your account</h1>
        <p className="text-muted">
          One account for membership, events and your digital member card.
        </p>
      </header>

      <RegisterForm />

      <p className="border-t border-line pt-5 text-center text-[15px] text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-link">Sign in</Link>
      </p>
    </div>
  )
}
