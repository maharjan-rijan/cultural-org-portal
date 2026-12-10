import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { authApi } from '@/api/auth'
import { applyServerErrors } from '@/utils/apiErrors'
import TextField from '@/components/form/TextField'
import PasswordField from '@/components/form/PasswordField'
import CheckboxField from '@/components/form/CheckboxField'
import FormAlert from '@/components/form/FormAlert'
import Button from '@/components/ui/Button'
import RegisterSuccess from '@/features/auth/components/RegisterSuccess'
import { registerSchema } from '@/features/auth/schemas'

export default function RegisterForm() {
  const [registeredEmail, setRegisteredEmail] = useState(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', password_confirmation: '', terms: false },
  })

  const signUp = useMutation({
    mutationFn: ({ terms, ...payload }) => authApi.register(payload),
    onSuccess: (_data, vars) => setRegisteredEmail(vars.email),
    onError: (err) => applyServerErrors(err, setError),
  })

  if (registeredEmail) return <RegisterSuccess email={registeredEmail} />

  return (
    <form onSubmit={handleSubmit((values) => signUp.mutate(values))} noValidate className="flex flex-col gap-5">
      <FormAlert message={errors.root?.server?.message} />

      <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Mobile number"
          type="tel"
          autoComplete="tel"
          inputMode="numeric"
          placeholder="98XXXXXXXX"
          error={errors.phone?.message}
          {...register('phone')}
        />
      </div>

      <PasswordField
        label="Password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        error={errors.password?.message}
        {...register('password')}
      />

      <PasswordField
        label="Confirm password"
        autoComplete="new-password"
        error={errors.password_confirmation?.message}
        {...register('password_confirmation')}
      />

      <CheckboxField error={errors.terms?.message} {...register('terms')}>
        I agree to the{' '}
        <Link to="/terms" className="font-semibold text-link underline">Terms of use</Link> and{' '}
        <Link to="/privacy" className="font-semibold text-link underline">Privacy policy</Link>.
      </CheckboxField>

      <Button type="submit" disabled={signUp.isPending} className="w-full">
        {signUp.isPending ? 'Creating account...' : 'Create account'}
      </Button>
    </form>
  )
}
