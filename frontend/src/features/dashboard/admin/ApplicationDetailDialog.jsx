import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { forms } from '@/features/forms/formsConfig'
import StatusBadge from '@/components/dashboard/StatusBadge'
import Button from '@/components/ui/Button'
import DownloadFormButton from '@/features/forms/DownloadFormButton'
import { dateTime } from '@/utils/dates'

/**
 * The two application kinds differ only in these settings:
 *   shown   = form fields already printed in the top block (or stored in their own columns), so left out of "All answers"
 *   subtitle = the line under the name
 *   top     = rows of the top block: [label, value, wide?]
 */
const KINDS = {
  general: {
    width: 'max-w-[640px]',
    shown: ['name_en', 'email', 'mobile', 'dob', 'province', 'branch', 'address_curr', 'reason', 'photo'],
    subtitle: (a) => `${a.reference} · ${a.branch?.name}`,
    top: (a) => [
      ['Email', a.email], ['Phone', a.phone], ['Date of birth', a.date_of_birth], ['Province', a.province],
      ['Address', a.address, true], ['Reason for joining', a.motivation, true], ['Submitted', dateTime(a.submitted_at)],
    ],
  },
  executive: {
    width: 'max-w-[680px]',
    shown: ['name_en', 'email', 'mobile', 'branch', 'branch_district', 'position', 'committee_level', 'department', 'photo'],
    subtitle: (a) => `${a.reference} · ${a.member_no}${a.branch ? ` · ${a.branch.name}` : ''}`,
    top: (a) => [
      ['Proposed position', a.position], ['Committee level', a.committee_level], ['Department', a.department, true],
      ['Email', a.email], ['Phone', a.phone], ['Submitted', dateTime(a.submitted_at)],
    ],
  },
}

function Item({ label, children, wide }) {
  if (children === null || children === undefined || children === '') return null
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="whitespace-pre-line break-words font-semibold">{children}</dd>
    </div>
  )
}

const Rows = ({ rows }) => <dl className="grid gap-3 sm:grid-cols-2">{rows.map(([k, v, wide]) => <Item key={k} label={k} wide={wide}>{v}</Item>)}</dl>

function Block({ title, rows }) {
  return (
    <section className="rounded-xl bg-soft p-4">
      <h3 className="mb-2 font-head text-lg font-bold">{title}</h3>
      <Rows rows={rows} />
    </section>
  )
}

/** Answers of the form that are not in the top block, grouped by form section. */
function answersOf(kind, data) {
  const { shown } = KINDS[kind]
  return forms[kind].sections.map((s) => ({
    title: s.title,
    rows: s.fields
      .filter((f) => f.type !== 'note' && f.type !== 'file' && !shown.includes(f.name) && data[f.name] != null && data[f.name] !== '')
      .map((f) => {
        const v = data[f.name]
        const text = f.type === 'select' && f.options?.length ? (f.options.find((o) => o.value === v)?.label ?? v) : f.type === 'checkbox' ? (v === '1' ? 'Yes' : 'No') : v
        return [f.label, text, f.type === 'textarea']
      }),
  })).filter((s) => s.rows.length)
}

/**
 * Everything the applicant filled in, plus interview and decision details. children = footer buttons.
 * kind: 'general' (membership form) | 'executive' (executive member form)
 */
export default function ApplicationDetailDialog({ open, kind = 'general', application: a, onClose, children }) {
  if (!a) return null
  const k = KINDS[kind]

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
        <DialogPanel className={`flex max-h-[90vh] w-full ${k.width} flex-col gap-4 overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-xl`}>
          <div className="flex items-start gap-4">
            {a.photo_url && <img src={a.photo_url} alt={`Photo of ${a.name}`} className="h-28 w-[88px] shrink-0 rounded-lg border border-line object-cover" />}
            <div className="min-w-0">
              <DialogTitle translate="no" className="font-head text-xl font-bold">{a.name}</DialogTitle>
              <p className="text-sm text-muted">{k.subtitle(a)}</p>
              <div className="mt-2"><StatusBadge status={a.status} /></div>
            </div>
          </div>

          <Rows rows={k.top(a)} />

          {a.interview_at && (
            <Block title="Interview" rows={[['When', dateTime(a.interview_at)], ['Where', a.interview_venue], ['Note', a.interview_note, true], ['Set by', a.scheduled_by]]} />
          )}
          {a.decided_at && (
            <Block title="Decision" rows={[['Decided by', a.decided_by], ['Date', dateTime(a.decided_at)], ['Reason', a.decision_reason, true]]} />
          )}

          {answersOf(kind, a.form_data ?? {}).map((s) => (
            <section key={s.title}>
              <h3 className="mb-2 border-b border-line pb-1 font-head text-lg font-bold">{s.title}</h3>
              <Rows rows={s.rows} />
            </section>
          ))}

          <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
            <DownloadFormButton application={a} kind={kind} />
            {children}
            <Button variant="outline" size="md" onClick={onClose}>Close</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
