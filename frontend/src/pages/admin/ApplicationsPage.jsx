import { useMemo, useState } from 'react'
import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import ConfirmDialog from '@/components/dashboard/ConfirmDialog'
import SearchField from '@/components/form/SearchField'
import Button from '@/components/ui/Button'
import { applications as initial } from '@/features/dashboard/dashboardData'
import { cx } from '@/utils/cx'

const filters = ['all', 'pending', 'approved', 'rejected']

export default function ApplicationsPage() {
  const [rows, setRows] = useState(initial) // later: useQuery + PATCH /membership/applications/:id
  const [status, setStatus] = useState('pending')
  const [q, setQ] = useState('')
  const [pending, setPending] = useState(null) // { row, action }

  const shown = useMemo(
    () => rows.filter((r) => (status === 'all' || r.status === status) && `${r.name} ${r.ref} ${r.branch}`.toLowerCase().includes(q.trim().toLowerCase())),
    [rows, status, q],
  )

  const confirm = () => {
    setRows((rs) => rs.map((r) => (r.id === pending.row.id ? { ...r, status: pending.action } : r)))
    setPending(null)
  }

  const columns = [
    { key: 'ref', header: 'Reference' },
    { key: 'name', header: 'Applicant' },
    { key: 'branch', header: 'Branch' },
    { key: 'date', header: 'Date' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions', header: 'Actions',
      render: (r) => r.status === 'pending' ? (
        <div className="flex gap-2">
          <Button size="md" className="!min-h-9 !px-4 !text-sm" onClick={() => setPending({ row: r, action: 'approved' })}>Approve</Button>
          <Button size="md" variant="outline" className="!min-h-9 !px-4 !text-sm" onClick={() => setPending({ row: r, action: 'rejected' })}>Reject</Button>
        </div>
      ) : <span className="text-muted">-</span>,
    },
  ]

  return (
    <>
      <DashHeader title="Membership applications" subtitle="Review and decide on new applications." />
      <div className="mb-5 flex flex-col gap-4">
        <SearchField value={q} onChange={setQ} label="Search applications" placeholder="Search by name, reference or branch" className="max-w-[460px]" />
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button key={f} type="button" aria-pressed={status === f} onClick={() => setStatus(f)}
              className={cx('min-h-11 rounded-full border px-4 text-sm font-semibold capitalize', status === f ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface')}>{f}</button>
          ))}
        </div>
      </div>
      <DataTable caption="Membership applications" rows={shown} columns={columns} empty="No applications match this filter." />

      <ConfirmDialog
        open={!!pending}
        title={pending?.action === 'approved' ? 'Approve application?' : 'Reject application?'}
        text={pending ? `${pending.row.ref} from ${pending.row.name} will be marked as ${pending.action}. The applicant is notified by email.` : ''}
        confirmLabel={pending?.action === 'approved' ? 'Approve' : 'Reject'}
        onConfirm={confirm} onClose={() => setPending(null)}
      />
    </>
  )
}
