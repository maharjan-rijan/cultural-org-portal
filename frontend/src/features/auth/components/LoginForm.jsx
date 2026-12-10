import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { authApi } from '@/api/auth'
import { useAuth } from '@/hooks/useAuth'
import { applyServerErrors } from '@/utils/apiErrors'
import { homeFor } from '@/utils/roles'
import TextField from '@/components/form/TextField'
import PasswordField from '@/components/form/PasswordField'
import CheckboxField from '@/components/form/CheckboxField'
import FormAlert from '@/components/form/FormAlert'
import Button from '@/components/ui/Button'
import { loginSchema } from '@/features/auth/schemas'

export default function LoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '', remember: false },
  })

  const login = useMutation({
    mutationFn: ({ identifier, password }) => authApi.login({ identifier, password }),
    onSuccess: ({ token, user }, vars) => {
      signIn(token, user, vars.remember)
      navigate(location.state?.from ?? homeFor(user), { replace: true })
    },
    onError: (err) => applyServerErrors(err, setError),
  })

  return (
    <form onSubmit={handleSubmit((values) => login.mutate(values))} noValidate className="flex flex-col gap-5">
      <FormAlert message={errors.root?.server?.message} />

      <TextField
        label="Email or mobile number"
        type="text"
        autoComplete="username"
        inputMode="email"
        placeholder="name@example.com or 98XXXXXXXX"
        error={errors.identifier?.message}
        {...register('identifier')}
      />

      <PasswordField
        label="Password"
        autoComplete="current-password"
        error={errors.password?.message}
        labelAction={
          <Link to="/forgot-password" className="inline-flex min-h-6 items-center text-sm font-semibold text-link">
            Forgot password?
          </Link>
        }
        {...register('password')}
      />

      <CheckboxField {...register('remember')}>Keep me signed in on this device</CheckboxField>

      <Button type="submit" disabled={login.isPending} className="w-full">
        {login.isPending ? 'Signing in...' : 'Sign in'}
      </Button>
    </form>
  )
}
