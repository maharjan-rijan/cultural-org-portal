import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useAuth } from '@/store/AuthContext'
import { profileApi } from '@/api/profile'
import { applyServerErrors } from '@/utils/apiErrors'
import DashHeader from '@/components/dashboard/DashHeader'
import Panel from '@/components/dashboard/Panel'
import TextField from '@/components/form/TextField'
import FormAlert from '@/components/form/FormAlert'
import Button from '@/components/ui/Button'
import { profileSchema } from '@/features/dashboard/member/profileSchema'

export default function MemberProfilePage() {
  const { user } = useAuth()
  const [saved, setSaved] = useState(false)
  const { register, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', phone: user?.phone ?? '', address: user?.address ?? '', occupation: user?.occupation ?? '' },
  })

  const save = useMutation({
    mutationFn: profileApi.update,
    onSuccess: () => setSaved(true),
    onError: (err) => applyServerErrors(err, setError),
  })

  return (
    <>
      <DashHeader title="My profile" subtitle="Keep your contact details up to date." />
      <Panel className="max-w-[640px]">
        <form onSubmit={handleSubmit((v) => { setSaved(false); save.mutate(v) })} noValidate className="flex flex-col gap-5">
          <FormAlert message={errors.root?.server?.message} />
          {saved && <p role="status" className="rounded-xl border border-line bg-soft px-4 py-3 font-semibold">Your profile was saved.</p>}
          <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
          <TextField label="Email" type="email" value={user?.email ?? ''} readOnly hint="Contact the office to change your email." />
          <TextField label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
          <TextField label="Address" autoComplete="street-address" error={errors.address?.message} {...register('address')} />
          <TextField label="Occupation (optional)" error={errors.occupation?.message} {...register('occupation')} />
          <Button type="submit" disabled={save.isPending} className="self-start">{save.isPending ? 'Saving...' : 'Save changes'}</Button>
        </form>
      </Panel>
    </>
  )
}
