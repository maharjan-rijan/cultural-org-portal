import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { forms } from '@/features/forms/formsConfig'
import StatusBadge from '@/components/dashboard/StatusBadge'
import Button from '@/components/ui/Button'
import DownloadFormButton from '@/features/forms/DownloadFormButton'

const dt = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : null)
// Shown in the top block already (or stored in their own columns), so left out of "All answers".
const SHOWN = new Set(['name_en', 'email', 'mobile', 'branch', 'branch_district', 'position', 'committee_level', 'department', 'photo'])

function Item({ label, children, wide }) {
  if (children === null || children === undefined || children === '') return null
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="whitespace-pre-line break-words font-semibold">{children}</dd>
    </div>
  )
}

/** Everything the member filled in on the executive form, plus interview and decision. children = footer buttons. */
export default function ExecutiveDetailDialog({ open, application: a, onClose, children }) {
  if (!a) return null
  const data = a.form_data ?? {}
  const answers = forms.executive.sections.map((s) => ({
    title: s.title,
    rows: s.fields
      .filter((f) => f.type !== 'note' && f.type !== 'file' && !SHOWN.has(f.name) && data[f.name] != null && data[f.name] !== '')
      .map((f) => {
        const v = data[f.name]
        const shown = f.type === 'select' && f.options?.length ? (f.options.find((o) => o.value === v)?.label ?? v) : f.type === 'checkbox' ? (v === '1' ? 'Yes' : 'No') : v
        return [f.label, shown, f.type === 'textarea']
      }),
  })).filter((s) => s.rows.length)

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
        <DialogPanel className="flex max-h-[90vh] w-full max-w-[680px] flex-col gap-4 overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-xl">
          <div className="flex items-start gap-4">
            {a.photo_url && <img src={a.photo_url} alt={`Photo of ${a.name}`} className="h-28 w-[88px] shrink-0 rounded-lg border border-line object-cover" />}
            <div className="min-w-0">
              <DialogTitle translate="no" className="font-head text-xl font-bold">{a.name}</DialogTitle>
              <p className="text-sm text-muted">{a.reference} · {a.member_no}{a.branch ? ` · ${a.branch.name}` : ''}</p>
              <div className="mt-2"><StatusBadge status={a.status} /></div>
            </div>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2">
            <Item label="Proposed position">{a.position}</Item>
            <Item label="Committee level">{a.committee_level}</Item>
            <Item label="Department" wide>{a.department}</Item>
            <Item label="Email">{a.email}</Item>
            <Item label="Phone">{a.phone}</Item>
            <Item label="Submitted">{dt(a.submitted_at)}</Item>
          </dl>

          {a.interview_at && (
            <section className="rounded-xl bg-soft p-4">
              <h3 className="mb-2 font-head text-lg font-bold">Interview</h3>
              <dl className="grid gap-3 sm:grid-cols-2">
                <Item label="When">{dt(a.interview_at)}</Item>
                <Item label="Where">{a.interview_venue}</Item>
                <Item label="Note" wide>{a.interview_note}</Item>
                <Item label="Set by">{a.scheduled_by}</Item>
              </dl>
            </section>
          )}

          {a.decided_at && (
            <section className="rounded-xl bg-soft p-4">
              <h3 className="mb-2 font-head text-lg font-bold">Decision</h3>
              <dl className="grid gap-3 sm:grid-cols-2">
                <Item label="Decided by">{a.decided_by}</Item>
                <Item label="Date">{dt(a.decided_at)}</Item>
                <Item label="Reason" wide>{a.decision_reason}</Item>
              </dl>
            </section>
          )}

          {answers.map((s) => (
            <section key={s.title}>
              <h3 className="mb-2 border-b border-line pb-1 font-head text-lg font-bold">{s.title}</h3>
              <dl className="grid gap-3 sm:grid-cols-2">{s.rows.map(([k, v, wide]) => <Item key={k} label={k} wide={wide}>{v}</Item>)}</dl>
            </section>
          ))}

          <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
            <DownloadFormButton application={a} kind="executive" />
            {children}
            <Button variant="outline" size="md" onClick={onClose}>Close</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
