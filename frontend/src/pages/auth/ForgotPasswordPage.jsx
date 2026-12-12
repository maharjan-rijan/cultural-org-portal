import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import SeoHead from '@/components/common/SeoHead'
import TextField from '@/components/form/TextField'
import FormAlert from '@/components/form/FormAlert'
import Button from '@/components/ui/Button'
import { authApi } from '@/api/auth'
import { useAuth } from '@/hooks/useAuth'
import { homeFor } from '@/utils/roles'
import { applyServerErrors } from '@/utils/apiErrors'
import { forgotSchema } from '@/features/auth/schemas'

export default function ForgotPasswordPage() {
  const { user } = useAuth()
  const [sentTo, setSentTo] = useState(null)
  const { register, handleSubmit, setError, formState: { errors } } = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { email: '' } })

  const send = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: (_, vars) => setSentTo(vars.email),
    onError: (err) => applyServerErrors(err, setError),
  })

  if (user) return <Navigate to={homeFor(user)} replace />

  return (
    <div className="flex flex-col gap-7">
      <SeoHead title="Forgot password" />
      <header className="flex flex-col gap-1.5">
        <h1 className="font-head text-[32px] font-bold leading-tight">Forgot password?</h1>
        <p className="text-muted">Enter your account email. We will send you a link to choose a new password.</p>
      </header>

      {sentTo ? (
        <div role="status" className="flex flex-col gap-4 rounded-2xl border border-line bg-soft p-6">
          <h2 className="font-head text-2xl font-bold">Check your inbox</h2>
          <p className="leading-relaxed text-muted">
            If <strong className="text-ink">{sentTo}</strong> has an account, a reset link is on its way. The link works for 60 minutes.
            Look in your spam folder if you do not see it.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button to="/login" size="md">Back to sign in</Button>
            <Button size="md" variant="outline" onClick={() => setSentTo(null)}>Use another email</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit((v) => send.mutate(v))} noValidate className="flex flex-col gap-5">
          <FormAlert message={errors.root?.server?.message} />
          <TextField label="Email" type="email" autoComplete="email" placeholder="name@example.com" error={errors.email?.message} {...register('email')} />
          <Button type="submit" disabled={send.isPending} className="w-full">{send.isPending ? 'Sending...' : 'Send reset link'}</Button>
        </form>
      )}

      <p className="border-t border-line pt-5 text-center text-[15px] text-muted">
        Remembered it? <Link to="/login" className="font-bold text-link">Sign in</Link>
      </p>
    </div>
  )
}
