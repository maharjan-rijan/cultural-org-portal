import { Link, Navigate } from 'react-router-dom'
import SeoHead from '@/components/common/SeoHead'
import { useAuth } from '@/hooks/useAuth'
import { homeFor } from '@/utils/roles'
import LoginForm from '@/features/auth/components/LoginForm'

export default function LoginPage() {
  const { user } = useAuth()
  if (user) return <Navigate to={homeFor(user)} replace /> // already signed in

  return (
    <div className="flex flex-col gap-7">
      <SeoHead title="Sign in" />
      <header className="flex flex-col gap-1.5">
        <h1 className="font-head text-[32px] font-bold leading-tight">Welcome back</h1>
        <p className="font-deva text-base font-semibold text-link">स्वागत छ</p>
        <p className="text-muted">Sign in to your member account.</p>
      </header>

      <LoginForm />

      <p className="border-t border-line pt-5 text-center text-[15px] text-muted">
        Want to join?{' '}
        <Link to="/membership/apply" className="font-bold text-link">Fill up the membership form</Link>
      </p>
    </div>
  )
}
