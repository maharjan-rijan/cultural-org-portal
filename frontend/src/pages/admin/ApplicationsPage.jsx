import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/store/AuthContext'
import { can, seesAllBranches as seesAll } from '@/config/permissions'
import { adminApi, errorText } from '@/api/admin'
import { useDebounced } from '@/features/dashboard/useDebounced'
import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import Pagination from '@/components/dashboard/Pagination'
import FilterChips from '@/components/dashboard/FilterChips'
import ActionMenu from '@/components/dashboard/ActionMenu'
import DecisionDialog from '@/components/dashboard/DecisionDialog'
import ApplicationDetailDialog from '@/features/dashboard/admin/ApplicationDetailDialog'
import InterviewDialog from '@/features/dashboard/admin/InterviewDialog'
import SearchField from '@/components/form/SearchField'
import SelectField from '@/components/form/SelectField'
import Button from '@/components/ui/Button'

const statuses = ['pending', 'interview', 'approved', 'rejected', 'all']
const when = (iso) => (iso ? new Date(iso).toLocaleDateString('en-GB') : '')
const whenTime = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '-')

/**
 * Membership applications. The membership officer of a branch sees the forms sent to that branch and uses
 * Action > Interview, Approve or Reject. An admin sees every branch but can only look.
 */
export default function ApplicationsPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const canAct = can(user, 'applications.decide')
  const seesAllBranches = seesAll(user) // admin or central committee

  const [status, setStatus] = useState('pending')
  const [q, setQ] = useState('')
  const [branch, setBranch] = useState('')
  const [page, setPage] = useState(1)
  const [viewing, setViewing] = useState(null)
  const [scheduling, setScheduling] = useState(null)
  const [deciding, setDeciding] = useState(null) // { row, decision }
  const search = useDebounced(q)

  const params = { page, q: search || undefined, branch_id: branch || undefined, status: status === 'all' ? undefined : status }
  const list = useQuery({ queryKey: ['applications', params], queryFn: () => adminApi.applications(params), placeholderData: keepPreviousData })
  const branches = useQuery({ queryKey: ['branches'], queryFn: adminApi.branches, enabled: seesAllBranches })

  const refresh = () => ['applications', 'members', 'summary'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))

  const schedule = useMutation({
    mutationFn: ({ row, ...payload }) => adminApi.scheduleInterview(row.id, payload),
    onSuccess: () => { setScheduling(null); setViewing(null); refresh() },
  })
  const decide = useMutation({
    mutationFn: ({ row, decision, reason }) => adminApi.decideApplication(row.id, { decision, reason: reason || undefined }),
    onSuccess: () => { setDeciding(null); setViewing(null); refresh() },
  })

  const pick = (setter) => (v) => { setter(v); setPage(1) }
  const rows = list.data?.data ?? []

  // The same options in the table menu and in the details window.
  const actionsFor = (r) => [
    { label: 'View details', onClick: () => setViewing(r) },
    { label: 'Interview', show: r.can_schedule, onClick: () => setScheduling(r) },
    { label: 'Approve', show: r.can_approve, onClick: () => setDeciding({ row: r, decision: 'approved' }) },
    { label: 'Reject', show: r.can_reject, onClick: () => setDeciding({ row: r, decision: 'rejected' }) },
  ]

  const columns = [
    { key: 'reference', header: 'Reference' },
    { key: 'name', header: 'Applicant' },
    { key: 'branch', header: 'Branch', render: (r) => r.branch?.name ?? '-' },
    { key: 'submitted_at', header: 'Submitted', render: (r) => when(r.submitted_at) },
    { key: 'interview_at', header: 'Interview', render: (r) => (r.interview_at ? whenTime(r.interview_at) : '-') },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'actions', header: 'Action', render: (r) => <ActionMenu name={r.name} label="Action" items={actionsFor(r)} /> },
  ]

  const approving = deciding?.decision === 'approved'

  return (
    <>
      <DashHeader title="Membership applications"
        subtitle={canAct ? 'Forms sent to your branch. Use Action to set an interview, then approve or reject.' : 'You can review every application. The membership officer of each branch decides.'} />

      <div className="mb-5 flex flex-col gap-4">
        <div className={seesAllBranches ? 'grid gap-4 md:grid-cols-[1fr_260px]' : ''}>
          <SearchField value={q} onChange={pick(setQ)} label="Search applications" placeholder="Search by name, email or reference" />
          {seesAllBranches && (
            <SelectField label="Branch" value={branch} onChange={pick(setBranch)} className="[&>label]:sr-only"
              options={[{ value: '', label: 'All branches' }, ...(branches.data ?? []).map((b) => ({ value: String(b.id), label: b.name }))]} />
          )}
        </div>
        <FilterChips label="Filter by status" value={status} onChange={pick(setStatus)} options={statuses} />
      </div>

      {list.isPending ? <p role="status" className="text-muted">Loading...</p>
        : list.isError ? <p role="alert" className="font-semibold text-link">{errorText(list.error)}</p>
        : <>
            <DataTable caption="Membership applications" rows={rows} columns={columns} empty="No applications match this filter." />
            <Pagination meta={list.data.meta} onPage={setPage} />
          </>}

      <ApplicationDetailDialog open={!!viewing} application={viewing} onClose={() => setViewing(null)}>
        {viewing?.can_schedule && <Button size="md" variant="outline" onClick={() => setScheduling(viewing)}>Interview</Button>}
        {viewing?.can_approve && <Button size="md" onClick={() => setDeciding({ row: viewing, decision: 'approved' })}>Approve</Button>}
        {viewing?.can_reject && <Button size="md" variant="outline" onClick={() => setDeciding({ row: viewing, decision: 'rejected' })}>Reject</Button>}
      </ApplicationDetailDialog>

      <InterviewDialog key={scheduling?.id ?? 'none'} open={!!scheduling} application={scheduling}
        busy={schedule.isPending} error={schedule.isError ? errorText(schedule.error) : null}
        onSave={(payload) => schedule.mutate({ row: scheduling, ...payload })} onClose={() => { schedule.reset(); setScheduling(null) }} />

      <DecisionDialog key={`${deciding?.row.id}-${deciding?.decision}`} open={!!deciding}
        title={approving ? 'Approve application?' : 'Reject application?'}
        text={deciding ? (approving
          ? `${deciding.row.name} becomes a member of ${deciding.row.branch?.name}. A login is created and a password link is sent by email.`
          : `${deciding.row.name} is told the application was not approved.`) : ''}
        confirmLabel={approving ? 'Approve' : 'Reject'} requireReason={!approving}
        busy={decide.isPending} error={decide.isError ? errorText(decide.error) : null}
        onConfirm={(reason) => decide.mutate({ ...deciding, reason })} onClose={() => { decide.reset(); setDeciding(null) }} />
    </>
  )
}
