import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/store/AuthContext'
import { can } from '@/config/permissions'
import { adminApi, errorText } from '@/api/admin'
import { useDebounced } from '@/features/dashboard/useDebounced'
import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import Pagination from '@/components/dashboard/Pagination'
import FilterChips from '@/components/dashboard/FilterChips'
import ActionMenu from '@/components/dashboard/ActionMenu'
import DecisionDialog from '@/components/dashboard/DecisionDialog'
import ExecutiveDetailDialog from '@/features/dashboard/admin/ExecutiveDetailDialog'
import InterviewDialog from '@/features/dashboard/admin/InterviewDialog'
import SearchField from '@/components/form/SearchField'
import Button from '@/components/ui/Button'

const statuses = ['pending', 'interview', 'approved', 'rejected', 'all']
const when = (iso) => (iso ? new Date(iso).toLocaleDateString('en-GB') : '')
const whenTime = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '-')

/**
 * Executive member applications. The secretary of the central committee uses Action > Interview, Approve or Reject.
 * The admin, chairperson, vice-chairperson and general secretary can look but not decide.
 */
export default function ExecutiveApplicationsPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const canAct = can(user, 'executive-applications.decide')

  const [status, setStatus] = useState('pending')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [viewing, setViewing] = useState(null)
  const [scheduling, setScheduling] = useState(null)
  const [deciding, setDeciding] = useState(null) // { row, decision }
  const search = useDebounced(q)

  const params = { page, q: search || undefined, status: status === 'all' ? undefined : status }
  const list = useQuery({ queryKey: ['executive-applications', params], queryFn: () => adminApi.executiveApplications(params), placeholderData: keepPreviousData })

  const refresh = () => ['executive-applications', 'members', 'summary'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))

  const schedule = useMutation({
    mutationFn: ({ row, ...payload }) => adminApi.scheduleExecutiveInterview(row.id, payload),
    onSuccess: () => { setScheduling(null); setViewing(null); refresh() },
  })
  const decide = useMutation({
    mutationFn: ({ row, decision, reason }) => adminApi.decideExecutiveApplication(row.id, { decision, reason: reason || undefined }),
    onSuccess: () => { setDeciding(null); setViewing(null); refresh() },
  })

  const pick = (setter) => (v) => { setter(v); setPage(1) }

  const actionsFor = (r) => [
    { label: 'View details', onClick: () => setViewing(r) },
    { label: 'Interview', show: r.can_schedule, onClick: () => setScheduling(r) },
    { label: 'Approve', show: r.can_approve, onClick: () => setDeciding({ row: r, decision: 'approved' }) },
    { label: 'Reject', show: r.can_reject, onClick: () => setDeciding({ row: r, decision: 'rejected' }) },
  ]

  const columns = [
    { key: 'reference', header: 'Reference' },
    { key: 'name', header: 'Applicant', render: (r) => <span>{r.name}<span className="block text-xs font-normal text-muted">{r.member_no}</span></span> },
    { key: 'branch', header: 'Branch', render: (r) => r.branch?.name ?? '-' },
    { key: 'position', header: 'Proposed position' },
    { key: 'submitted_at', header: 'Submitted', render: (r) => when(r.submitted_at) },
    { key: 'interview_at', header: 'Interview', render: (r) => (r.interview_at ? whenTime(r.interview_at) : '-') },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'actions', header: 'Action', render: (r) => <ActionMenu name={r.name} label="Action" items={actionsFor(r)} /> },
  ]

  const approving = deciding?.decision === 'approved'

  return (
    <>
      <DashHeader title="Executive member applications"
        subtitle={canAct ? 'Applications from members. Use Action to set an interview, then approve or reject.' : 'You can review every application. The secretary of the central committee decides.'} />

      <div className="mb-5 flex flex-col gap-4">
        <SearchField value={q} onChange={pick(setQ)} label="Search applications" placeholder="Search by name, email, member number or reference" />
        <FilterChips label="Filter by status" value={status} onChange={pick(setStatus)} options={statuses} />
      </div>

      {list.isPending ? <p role="status" className="text-muted">Loading...</p>
        : list.isError ? <p role="alert" className="font-semibold text-link">{errorText(list.error)}</p>
        : <>
            <DataTable caption="Executive member applications" rows={list.data.data} columns={columns} empty="No applications match this filter." />
            <Pagination meta={list.data.meta} onPage={setPage} />
          </>}

      <ExecutiveDetailDialog open={!!viewing} application={viewing} onClose={() => setViewing(null)}>
        {viewing?.can_schedule && <Button size="md" variant="outline" onClick={() => setScheduling(viewing)}>Interview</Button>}
        {viewing?.can_approve && <Button size="md" onClick={() => setDeciding({ row: viewing, decision: 'approved' })}>Approve</Button>}
        {viewing?.can_reject && <Button size="md" variant="outline" onClick={() => setDeciding({ row: viewing, decision: 'rejected' })}>Reject</Button>}
      </ExecutiveDetailDialog>

      <InterviewDialog key={scheduling?.id ?? 'none'} open={!!scheduling} application={scheduling}
        busy={schedule.isPending} error={schedule.isError ? errorText(schedule.error) : null}
        onSave={(payload) => schedule.mutate({ row: scheduling, ...payload })} onClose={() => { schedule.reset(); setScheduling(null) }} />

      <DecisionDialog key={`${deciding?.row.id}-${deciding?.decision}`} open={!!deciding}
        title={approving ? 'Approve executive member?' : 'Reject application?'}
        text={deciding ? (approving
          ? `${deciding.row.name} becomes an executive member of the central committee and can see members of every branch.`
          : `${deciding.row.name} is told the application was not approved.`) : ''}
        confirmLabel={approving ? 'Approve' : 'Reject'} requireReason={!approving}
        busy={decide.isPending} error={decide.isError ? errorText(decide.error) : null}
        onConfirm={(reason) => decide.mutate({ ...deciding, reason })} onClose={() => { decide.reset(); setDeciding(null) }} />
    </>
  )
}
