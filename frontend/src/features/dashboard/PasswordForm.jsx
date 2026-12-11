import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { profileApi } from '@/api/profile'
import { applyServerErrors } from '@/utils/apiErrors'
import PasswordField from '@/components/form/PasswordField'
import FormAlert from '@/components/form/FormAlert'
import Button from '@/components/ui/Button'
import { passwordSchema } from '@/features/dashboard/profileSchema'

export default function PasswordForm() {
  const [done, setDone] = useState(false)
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current_password: '', password: '', password_confirmation: '' },
  })

  const change = useMutation({
    mutationFn: profileApi.updatePassword,
    onSuccess: () => { setDone(true); reset() },
    onError: (err) => applyServerErrors(err, setError),
  })

  return (
    <form onSubmit={handleSubmit((v) => { setDone(false); change.mutate(v) })} noValidate className="flex max-w-[480px] flex-col gap-5">
      <FormAlert message={errors.root?.server?.message} />
      {done && <p role="status" className="rounded-xl border border-line bg-soft px-4 py-3 font-semibold">Password changed. Other devices were signed out.</p>}

      <PasswordField label="Current password" autoComplete="current-password" error={errors.current_password?.message} {...register('current_password')} />
      <PasswordField label="New password" autoComplete="new-password" hint="At least 8 characters with a letter and a number." error={errors.password?.message} {...register('password')} />
      <PasswordField label="Confirm new password" autoComplete="new-password" error={errors.password_confirmation?.message} {...register('password_confirmation')} />

      <Button type="submit" disabled={change.isPending} className="self-start">{change.isPending ? 'Updating...' : 'Change password'}</Button>
    </form>
  )
}
