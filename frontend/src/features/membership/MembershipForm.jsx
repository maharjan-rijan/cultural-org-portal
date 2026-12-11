import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { membershipApi } from '@/api/membership'
import { publicApi } from '@/api/admin'
import { applyServerErrors } from '@/utils/apiErrors'
import TextField from '@/components/form/TextField'
import TextAreaField from '@/components/form/TextAreaField'
import SelectField from '@/components/form/SelectField'
import CheckboxField from '@/components/form/CheckboxField'
import FormAlert from '@/components/form/FormAlert'
import Button from '@/components/ui/Button'
import { membershipSchema } from '@/features/membership/schemas'
import { provinceChoices } from '@/features/membership/membershipData'

const Fieldset = ({ legend, children }) => (
  <fieldset className="flex flex-col gap-5">
    <legend className="mb-1 border-b border-line pb-2 font-head text-xl font-bold">{legend}</legend>
    {children}
  </fieldset>
)

export default function MembershipForm({ onDone }) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(membershipSchema),
    defaultValues: {
      name: '', dob: '', phone: '', email: '', province: '', branch: '',
      address: '', occupation: '', motivation: '', declaration: false, website: '',
    },
  })

  const branchList = useQuery({ queryKey: ['public-branches'], queryFn: publicApi.branches, staleTime: 10 * 60 * 1000 })
  const branchChoices = [
    { value: '', label: branchList.isPending ? 'Loading branches...' : 'Select branch' },
    ...(branchList.data ?? []).map((b) => ({ value: String(b.id), label: `${b.name} (${b.district})` })),
  ]

  const apply = useMutation({
    mutationFn: ({ declaration, ...payload }) => membershipApi.apply(payload),
    onSuccess: (data, vars) => { onDone({ reference: data?.reference, email: vars.email }) },
    onError: (err) => {
      // The API names two fields differently from the form.
      const errors = err?.response?.data?.errors
      if (errors) {
        if (errors.date_of_birth) { errors.dob = errors.date_of_birth; delete errors.date_of_birth }
        if (errors.branch_id) { errors.branch = errors.branch_id; delete errors.branch_id }
      }
      applyServerErrors(err, setError)
    },
  })

  const select = (name, label, options) => (
    <Controller control={control} name={name}
      render={({ field }) => <SelectField label={label} value={field.value} onChange={field.onChange} options={options} />} />
  )

  return (
    <form onSubmit={handleSubmit((v) => apply.mutate(v))} noValidate className="flex flex-col gap-8">
      <FormAlert message={errors.root?.server?.message} />

      <Fieldset legend="1. Personal details">
        <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Date of birth" type="date" autoComplete="bday" error={errors.dob?.message} {...register('dob')} />
          <TextField label="Occupation (optional)" error={errors.occupation?.message} {...register('occupation')} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Mobile number" type="tel" inputMode="numeric" placeholder="98XXXXXXXX" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
          <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        </div>
      </Fieldset>

      <Fieldset legend="2. Where do you live?">
        <div className="grid gap-5 sm:grid-cols-2">
          {select('province', 'Province', provinceChoices)}
          {select('branch', 'Your branch', branchChoices)}
        </div>
        <TextField label="Address" autoComplete="street-address" hint="District, municipality, ward and tole." error={errors.address?.message} {...register('address')} />
      </Fieldset>

      <Fieldset legend="3. Tell us more (optional)">
        <TextAreaField label="Why do you want to join?" error={errors.motivation?.message} {...register('motivation')} />
      </Fieldset>

      {/* Honeypot field: hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input type="text" tabIndex={-1} autoComplete="off" {...register('website')} /></label>
      </div>

      <CheckboxField error={errors.declaration?.message} {...register('declaration')}>
        I confirm the information is correct and I agree to follow the organization's constitution.
      </CheckboxField>

      <Button type="submit" disabled={apply.isPending} className="w-full sm:w-auto sm:self-start">
        {apply.isPending ? 'Submitting...' : 'Submit application'}
      </Button>
    </form>
  )
}
