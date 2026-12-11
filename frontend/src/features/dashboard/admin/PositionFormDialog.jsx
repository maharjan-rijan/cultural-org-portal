import { useState } from 'react'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi, errorText } from '@/api/admin'
import MemberPicker from '@/features/dashboard/admin/MemberPicker'
import { positionOptions } from '@/features/dashboard/admin/positionOptions'
import SelectField from '@/components/form/SelectField'
import TextAreaField from '@/components/form/TextAreaField'
import Button from '@/components/ui/Button'

/** mode 'nominate' (branch admin, goes to the admin for approval) or 'appoint' (admin, takes effect at once). */
export default function PositionFormDialog({ open, mode, onClose }) {
  const qc = useQueryClient()
  const [member, setMember] = useState(null)
  const [position, setPosition] = useState('advisor')
  const [note, setNote] = useState('')
  const nominate = mode === 'nominate'

  const save = useMutation({
    mutationFn: () => (nominate
      ? adminApi.nominate({ user_id: member.id, position, note: note || undefined })
      : adminApi.appoint({ user_id: member.id, position })),
    onSuccess: () => {
      ['position-requests', 'positions', 'summary', 'members'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
      close()
    },
  })

  const close = () => { setMember(null); setNote(''); save.reset(); onClose() }

  return (
    <Dialog open={open} onClose={close} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
        <DialogPanel className="flex w-full max-w-[480px] flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-xl">
          <DialogTitle className="font-head text-xl font-bold">{nominate ? 'Nominate a member' : 'Appoint a member'}</DialogTitle>
          <p className="text-muted">{nominate ? 'The admin approves or rejects your nomination.' : 'The appointment takes effect immediately.'}</p>
          <MemberPicker value={member} onChange={setMember} />
          <SelectField label="Position" value={position} onChange={setPosition} options={positionOptions} />
          {nominate && <TextAreaField label="Why this member? (optional)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />}
          {save.isError && <p role="alert" className="text-sm font-semibold text-link">{errorText(save.error)}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="md" onClick={close}>Cancel</Button>
            <Button size="md" disabled={!member || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Saving...' : nominate ? 'Send nomination' : 'Appoint'}</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
