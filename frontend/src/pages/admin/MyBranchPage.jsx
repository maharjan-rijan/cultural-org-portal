import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminApi, errorText } from '@/api/admin'
import DashHeader from '@/components/dashboard/DashHeader'
import Panel from '@/components/dashboard/Panel'
import TextField from '@/components/form/TextField'
import SelectField from '@/components/form/SelectField'
import Button from '@/components/ui/Button'

function BranchForm({ branch }) {
  const qc = useQueryClient()
  const { register, handleSubmit, reset } = useForm({ defaultValues: branch })
  useEffect(() => { reset(branch) }, [branch, reset])

  const save = useMutation({
    mutationFn: (v) => adminApi.updateBranch(branch.id, { address: v.address, contact_person: v.contact_person, phone: v.phone, email: v.email }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['branches'] }),
  })

  return (
    <Panel title={branch.name}>
      <p className="mb-4 text-muted">{branch.district}, {branch.province} province</p>
      <form onSubmit={handleSubmit((v) => save.mutate(v))} noValidate className="flex max-w-[560px] flex-col gap-5">
        <TextField label="Address" {...register('address')} />
        <TextField label="Contact person" {...register('contact_person')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Phone" type="tel" {...register('phone')} />
          <TextField label="Email" type="email" {...register('email')} />
        </div>
        {save.isError && <p role="alert" className="text-sm font-semibold text-link">{errorText(save.error)}</p>}
        {save.isSuccess && <p role="status" className="text-sm font-semibold">Branch details saved.</p>}
        <Button type="submit" size="md" disabled={save.isPending} className="self-start">{save.isPending ? 'Saving...' : 'Save changes'}</Button>
      </form>
    </Panel>
  )
}

export default function MyBranchPage() {
  const list = useQuery({ queryKey: ['branches'], queryFn: adminApi.branches })
  const [pick, setPick] = useState('')
  const branches = list.data ?? []
  const current = branches.find((b) => String(b.id) === pick) ?? branches[0]

  return (
    <>
      <DashHeader title="My branch" subtitle="Contact details shown to the public and to applicants." />
      {list.isPending ? <p role="status" className="text-muted">Loading...</p>
        : list.isError ? <p role="alert" className="font-semibold text-link">{errorText(list.error)}</p>
        : !current ? <p className="text-muted">No branch is assigned to your account yet. Ask an admin.</p>
        : <div className="flex flex-col gap-5">
            {branches.length > 1 && (
              <SelectField label="Branch" value={String(current.id)} onChange={setPick} className="max-w-[320px]"
                options={branches.map((b) => ({ value: String(b.id), label: b.name }))} />
            )}
            <BranchForm key={current.id} branch={current} />
          </div>}
    </>
  )
}
