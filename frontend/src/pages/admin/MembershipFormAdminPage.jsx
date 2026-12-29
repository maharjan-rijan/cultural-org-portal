import { useEffect, useState } from 'react'
import { Switch } from '@headlessui/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { membershipFormApi } from '@/api/membershipForm'
import { errorText } from '@/api/admin'
import DashHeader from '@/components/dashboard/DashHeader'
import Panel from '@/components/dashboard/Panel'
import TextField from '@/components/form/TextField'
import TextAreaField from '@/components/form/TextAreaField'
import Button from '@/components/ui/Button'
import { cx } from '@/utils/cx'

const p2 = (n) => String(n).padStart(2, '0')
// ISO time -> "2026-12-20T11:00" in the person's own time zone, as <input type="datetime-local"> wants it
const toInput = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`
}
const toIso = (v) => (v ? new Date(v).toISOString() : null)
const MIN_GAP_DAYS = 365 // the form must stay scheduled for at least a year

/** Chairperson and super admin: open or close the public membership form, now or by date. */
export default function MembershipFormAdminPage() {
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['membership-form', 'admin'], queryFn: membershipFormApi.get })
  const [open, setOpen] = useState(true)
  const [opensAt, setOpensAt] = useState('')
  const [closesAt, setClosesAt] = useState('')
  const [message, setMessage] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!q.data) return
    setOpen(q.data.open); setOpensAt(toInput(q.data.opens_at)); setClosesAt(toInput(q.data.closes_at)); setMessage(q.data.custom_message ?? '')
  }, [q.data])

  const save = useMutation({
    mutationFn: () => membershipFormApi.save({ open, opens_at: toIso(opensAt), closes_at: toIso(closesAt), message: message.trim() || null }),
    onSuccess: () => { setSaved(true); qc.invalidateQueries({ queryKey: ['membership-form'] }) },
  })
  const touch = (set) => (v) => { setSaved(false); set(v) }
  const live = q.data?.is_open
  const gapTooShort = !!opensAt && !!closesAt && new Date(closesAt) - new Date(opensAt) < MIN_GAP_DAYS * 864e5
  const earliestClose = opensAt ? toInput(new Date(new Date(opensAt).getTime() + MIN_GAP_DAYS * 864e5).toISOString()) : undefined

  return (
    <>
      <DashHeader title="Membership form" subtitle="Open or close the public membership application form.">
        <Button size="md" variant="outline" to="/membership/apply">View form</Button>
      </DashHeader>

      {q.isPending ? <p role="status" className="text-muted">Loading...</p>
        : q.isError ? <p role="alert" className="font-semibold text-link">{errorText(q.error)}</p>
        : (
          <form className="flex max-w-[720px] flex-col gap-5" noValidate onSubmit={(e) => { e.preventDefault(); setSaved(false); if (!gapTooShort) save.mutate() }}>
            <p role="status" className={cx('rounded-xl px-4 py-3 font-semibold', live ? 'bg-soft text-ink' : 'bg-primary/10 text-link')}>
              Right now the form is {live ? 'OPEN: people can apply.' : 'CLOSED: visitors see a notice instead of the form.'}
            </p>

            <Panel title="Switch">
              <Switch checked={open} onChange={touch(setOpen)} className="group flex min-h-11 items-center gap-3 text-left">
                <span className="relative inline-flex h-7 w-12 shrink-0 rounded-full bg-line transition group-data-checked:bg-primary">
                  <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition group-data-checked:translate-x-5" />
                </span>
                <span className="font-semibold">{open ? 'Form is switched on' : 'Form is switched off'}</span>
              </Switch>
              <p className="mt-2 text-sm text-muted">Switch it off to close the form at once. When it is on, the dates below decide.</p>
            </Panel>

            <Panel title="Dates (optional)">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField type="datetime-local" label="Opens on" value={opensAt} onChange={(e) => touch(setOpensAt)(e.target.value)} hint="Closed before this time." />
                <TextField type="datetime-local" label="Closes on" min={earliestClose} value={closesAt} onChange={(e) => touch(setClosesAt)(e.target.value)}
                  error={gapTooShort ? `Closing must be at least ${MIN_GAP_DAYS} days after opening.` : undefined} hint={`Closed from this time. At least ${MIN_GAP_DAYS} days after the opening date.`} />
              </div>
              {(opensAt || closesAt) && (
                <button type="button" onClick={() => { touch(setOpensAt)(''); setClosesAt('') }} className="mt-3 min-h-11 font-semibold text-link">Clear the dates</button>
              )}
            </Panel>

            <TextAreaField label="Message for visitors while it is closed (optional)" rows={3} value={message} onChange={(e) => touch(setMessage)(e.target.value)}
              hint="Leave empty to use the standard message." maxLength={500} />

            {save.isError && <p role="alert" className="font-semibold text-link">{errorText(save.error)}</p>}
            {saved && <p role="status" className="font-semibold text-link">Saved.</p>}
            <div><Button type="submit" size="md" disabled={save.isPending}>{save.isPending ? 'Saving...' : 'Save'}</Button></div>
          </form>
        )}
    </>
  )
}
