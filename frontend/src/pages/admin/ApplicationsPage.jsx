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
import DetailDialog from '@/components/dashboard/DetailDialog'
import DecisionDialog from '@/components/dashboard/DecisionDialog'
import SearchField from '@/components/form/SearchField'
import SelectField from '@/components/form/SelectField'
import Button from '@/components/ui/Button'
import ActionMenu from '@/components/dashboard/ActionMenu'

const statuses = ['pending', 'approved', 'rejected', 'all']
const when = (iso) => (iso ? new Date(iso).toLocaleDateString() : '')

export default function ApplicationsPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const canDecide = can(user, 'applications.decide')
  const seesAllBranches = can(user, 'organization.manage') // admin, super admin

  const [status, setStatus] = useState('pending')
  const [q, setQ] = useState('')
  const [branch, setBranch] = useState('')
  const [page, setPage] = useState(1)
  const [viewing, setViewing] = useState(null)   // application shown in the review dialog
  const [deciding, setDeciding] = useState(null) // { row, decision }
  const search = useDebounced(q)

  const params = { page, q: search || undefined, branch_id: branch || undefined, status: status === 'all' ? undefined : status }
  const list = useQuery({ queryKey: ['applications', params], queryFn: () => adminApi.applications(params), placeholderData: keepPreviousData })
  const branches = useQuery({ queryKey: ['branches'], queryFn: adminApi.branches, enabled: seesAllBranches })

  const decide = useMutation({
    mutationFn: ({ row, decision, reason }) => adminApi.decideApplication(row.id, { decision, reason: reason || undefined }),
    onSuccess: () => {
      setDeciding(null); setViewing(null)
      qc.invalidateQueries({ queryKey: ['applications'] })
      qc.invalidateQueries({ queryKey: ['members'] })
      qc.invalidateQueries({ queryKey: ['summary'] })
    },
  })

  const pick = (setter) => (v) => { setter(v); setPage(1) }
  const rows = list.data?.data ?? []

  const columns = [
    { key: 'reference', header: 'Reference' },
    { key: 'name', header: 'Applicant' },
    { key: 'branch', header: 'Branch', render: (r) => r.branch?.name ?? '-' },
    { key: 'submitted_at', header: 'Submitted', render: (r) => when(r.submitted_at) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions', header: 'Actions',
      render: (r) => (
        <ActionMenu name={r.name} items={[
          { label: r.can_decide ? 'Review details' : 'View details', onClick: () => setViewing(r) },
          { label: 'Approve', show: r.can_decide, onClick: () => setDeciding({ row: r, decision: 'approved' }) },
          { label: 'Reject', show: r.can_decide, onClick: () => setDeciding({ row: r, decision: 'rejected' }) },
        ]} />
      ),
    },
  ]

  const branchOptions = [{ value: '', label: 'All branches' }, ...(branches.data ?? []).map((b) => ({ value: String(b.id), label: b.name }))]
  const approving = deciding?.decision === 'approved'

  return (
    <>
      <DashHeader title="Membership applications"
        subtitle={canDecide ? 'Approve or reject applications to your branch.' : 'You can review every application. The branch admin of each branch approves or rejects it.'} />

      <div className="mb-5 flex flex-col gap-4">
        <div className={seesAllBranches ? 'grid gap-4 md:grid-cols-[1fr_260px]' : ''}>
          <SearchField value={q} onChange={pick(setQ)} label="Search applications" placeholder="Search by name, email or reference" />
          {seesAllBranches && <SelectField label="Branch" value={branch} onChange={pick(setBranch)} options={branchOptions} className="[&>label]:sr-only" />}
        </div>
        <FilterChips label="Filter by status" value={status} onChange={pick(setStatus)} options={statuses} />
      </div>

      {list.isPending ? <p role="status" className="text-muted">Loading...</p>
        : list.isError ? <p role="alert" className="font-semibold text-link">{errorText(list.error)}</p>
        : <>
            <DataTable caption="Membership applications" rows={rows} columns={columns} empty="No applications match this filter." />
            <Pagination meta={list.data.meta} onPage={setPage} />
          </>}

      <DetailDialog open={!!viewing} title={viewing ? `${viewing.reference} · ${viewing.name}` : ''} onClose={() => setViewing(null)}
        rows={viewing ? [
          ['Status', viewing.status], ['Branch', viewing.branch?.name], ['Email', viewing.email], ['Phone', viewing.phone],
          ['Date of birth', viewing.date_of_birth], ['Province', viewing.province], ['Occupation', viewing.occupation],
          ['Submitted', when(viewing.submitted_at)], ['Address', viewing.address], ['Motivation', viewing.motivation],
          ['Decided by', viewing.decided_by], ['Reason', viewing.decision_reason],
        ] : []}>
        {viewing?.can_decide && <>
          <Button size="md" onClick={() => setDeciding({ row: viewing, decision: 'approved' })}>Approve</Button>
          <Button size="md" variant="outline" onClick={() => setDeciding({ row: viewing, decision: 'rejected' })}>Reject</Button>
        </>}
      </DetailDialog>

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
