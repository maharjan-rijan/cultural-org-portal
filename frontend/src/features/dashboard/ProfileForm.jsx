import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { profileApi } from '@/api/profile'
import { useAuth } from '@/store/AuthContext'
import { applyServerErrors } from '@/utils/apiErrors'
import TextField from '@/components/form/TextField'
import SelectField from '@/components/form/SelectField'
import FormAlert from '@/components/form/FormAlert'
import Button from '@/components/ui/Button'
import { provinceChoices } from '@/features/membership/membershipData'
import { genderOptions, profileSchema } from '@/features/dashboard/profileSchema'

export default function ProfileForm() {
  const { user, updateUser } = useAuth()
  const [saved, setSaved] = useState(false)
  const a = user?.address ?? {}

  const { register, control, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '', phone: user?.phone ?? '', gender: user?.gender ?? '', date_of_birth: user?.date_of_birth ?? '',
      occupation: user?.occupation ?? '', province: a.province ?? '', district: a.district ?? '',
      municipality: a.municipality ?? '', ward_no: a.ward_no ? String(a.ward_no) : '', address: a.address ?? '',
    },
  })

  const save = useMutation({
    mutationFn: profileApi.update,
    onSuccess: (data) => { updateUser(data.user); setSaved(true) },
    onError: (err) => applyServerErrors(err, setError),
  })

  const select = (name, label, options) => (
    <Controller control={control} name={name}
      render={({ field }) => <SelectField label={label} value={field.value ?? ''} onChange={field.onChange} options={options} />} />
  )

  return (
    <form onSubmit={handleSubmit((v) => { setSaved(false); save.mutate(v) })} noValidate className="flex flex-col gap-5">
      <FormAlert message={errors.root?.server?.message} />
      {saved && <p role="status" className="rounded-xl border border-line bg-soft px-4 py-3 font-semibold">Your profile was saved.</p>}

      <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />

      {/* Email is the sign-in identity: it can only be changed by the office. */}
      <TextField label="Email" type="email" value={user?.email ?? ''} readOnly aria-readonly="true"
        hint="Your email cannot be changed. Contact the office if it is wrong." className="[&_input]:cursor-not-allowed [&_input]:bg-soft [&_input]:text-muted" />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
        {select('gender', 'Gender', genderOptions)}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Date of birth" type="date" autoComplete="bday" error={errors.date_of_birth?.message} {...register('date_of_birth')} />
        <TextField label="Occupation" error={errors.occupation?.message} {...register('occupation')} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {select('province', 'Province', provinceChoices)}
        <TextField label="District" error={errors.district?.message} {...register('district')} />
        <TextField label="Municipality / rural municipality" error={errors.municipality?.message} {...register('municipality')} />
        <TextField label="Ward no." type="number" inputMode="numeric" min="1" max="35" error={errors.ward_no?.message} {...register('ward_no')} />
      </div>
      <TextField label="Street / tole" autoComplete="street-address" error={errors.address?.message} {...register('address')} />

      <Button type="submit" disabled={save.isPending} className="self-start">{save.isPending ? 'Saving...' : 'Save changes'}</Button>
    </form>
  )
}
