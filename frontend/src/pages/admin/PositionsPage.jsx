import { useState } from 'react'
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/store/AuthContext'
import { can } from '@/config/permissions'
import { adminApi, errorText } from '@/api/admin'
import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import Pagination from '@/components/dashboard/Pagination'
import FilterChips from '@/components/dashboard/FilterChips'
import ConfirmDialog from '@/components/dashboard/ConfirmDialog'
import DecisionDialog from '@/components/dashboard/DecisionDialog'
import PositionFormDialog from '@/features/dashboard/admin/PositionFormDialog'
import Button from '@/components/ui/Button'
import ActionMenu from '@/components/dashboard/ActionMenu'
import { cx } from '@/utils/cx'

const when = (iso) => (iso ? new Date(iso).toLocaleDateString() : '')
const tabCls = ({ selected }) => cx('min-h-11 rounded-full border px-5 font-semibold', selected ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface')

export default function PositionsPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const canManage = can(user, 'positions.manage')     // admin: approve, reject, appoint, end
  const canNominate = can(user, 'positions.nominate') // branch admin

  const [status, setStatus] = useState('pending')
  const [reqPage, setReqPage] = useState(1)
  const [holdPage, setHoldPage] = useState(1)
  const [form, setForm] = useState(false)
  const [deciding, setDeciding] = useState(null) // { row, decision }
  const [ending, setEnding] = useState(null)

  const reqParams = { page: reqPage, status: status === 'all' ? undefined : status }
  const requests = useQuery({ queryKey: ['position-requests', reqParams], queryFn: () => adminApi.positionRequests(reqParams), placeholderData: keepPreviousData })
  const holders = useQuery({ queryKey: ['positions', holdPage], queryFn: () => adminApi.positions({ page: holdPage }), placeholderData: keepPreviousData })

  const refresh = () => ['position-requests', 'positions', 'summary', 'members'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
  const decide = useMutation({
    mutationFn: ({ row, decision, reason }) => adminApi.decidePositionRequest(row.id, { decision, reason: reason || undefined }),
    onSuccess: () => { setDeciding(null); refresh() },
  })
  const end = useMutation({ mutationFn: (row) => adminApi.endPosition(row.id), onSuccess: () => { setEnding(null); refresh() } })

  const requestColumns = [
    { key: 'nominee', header: 'Member', render: (r) => <span>{r.nominee?.name} <span className="text-muted">{r.nominee?.member_no}</span></span> },
    { key: 'position_label', header: 'Position' },
    { key: 'branch', header: 'Branch', render: (r) => r.branch?.name ?? '-' },
    { key: 'requested_by', header: 'Nominated by' },
    { key: 'submitted_at', header: 'Date', render: (r) => when(r.submitted_at) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions', header: 'Actions',
      render: (r) => r.can_decide ? (
        <ActionMenu name={r.nominee?.name} items={[
          { label: 'Approve', onClick: () => setDeciding({ row: r, decision: 'approved' }) },
          { label: 'Reject', onClick: () => setDeciding({ row: r, decision: 'rejected' }) },
        ]} />
      ) : <span className="text-muted">{r.decision_reason ?? '-'}</span>,
    },
  ]

  const holderColumns = [
    { key: 'member', header: 'Member', render: (h) => <span>{h.member?.name} <span className="text-muted">{h.member?.member_no}</span></span> },
    { key: 'position_label', header: 'Position' },
    { key: 'branch', header: 'Branch', render: (h) => h.branch?.name ?? '-' },
    { key: 'appointed_at', header: 'Since', render: (h) => when(h.appointed_at) },
    { key: 'appointed_by', header: 'Appointed by' },
    {
      key: 'actions', header: 'Actions',
      render: (h) => <ActionMenu name={h.member?.name} items={[{ label: 'End term', show: h.can_end, onClick: () => setEnding(h) }]} />,
    },
  ]

  const approving = deciding?.decision === 'approved'

  const body = (q, columns, caption, empty, onPage) => (
    q.isPending ? <p role="status" className="text-muted">Loading...</p>
      : q.isError ? <p role="alert" className="font-semibold text-link">{errorText(q.error)}</p>
      : <><DataTable caption={caption} rows={q.data.data} columns={columns} empty={empty} /><Pagination meta={q.data.meta} onPage={onPage} /></>
  )

  return (
    <>
      <DashHeader title="Positions"
        subtitle={canManage ? 'Approve nominations or appoint organizers, office managers, advisors and executive members.' : 'Nominate members of your branch. The admin approves each nomination.'}>
        {(canManage || canNominate) && <Button size="md" onClick={() => setForm(true)}>{canManage ? 'Appoint member' : 'Nominate member'}</Button>}
      </DashHeader>

      <TabGroup>
        <TabList className="mb-5 flex flex-wrap gap-2">
          <Tab className={tabCls}>Requests</Tab>
          <Tab className={tabCls}>Current office holders</Tab>
        </TabList>
        <TabPanels>
          <TabPanel className="flex flex-col gap-4">
            <FilterChips label="Filter by status" value={status} onChange={(v) => { setStatus(v); setReqPage(1) }} options={['pending', 'approved', 'rejected', 'all']} />
            {body(requests, requestColumns, 'Position requests', 'No requests match this filter.', setReqPage)}
          </TabPanel>
          <TabPanel>{body(holders, holderColumns, 'Current office holders', 'No office holders yet.', setHoldPage)}</TabPanel>
        </TabPanels>
      </TabGroup>

      <PositionFormDialog open={form} mode={canManage ? 'appoint' : 'nominate'} onClose={() => setForm(false)} />

      <DecisionDialog key={`${deciding?.row.id}-${deciding?.decision}`} open={!!deciding}
        title={approving ? 'Approve position?' : 'Reject nomination?'}
        text={deciding ? (approving ? `${deciding.row.nominee?.name} becomes ${deciding.row.position_label}.` : `The nomination of ${deciding.row.nominee?.name} as ${deciding.row.position_label} is declined.`) : ''}
        confirmLabel={approving ? 'Approve' : 'Reject'} requireReason={!approving}
        busy={decide.isPending} error={decide.isError ? errorText(decide.error) : null}
        onConfirm={(reason) => decide.mutate({ ...deciding, reason })} onClose={() => { decide.reset(); setDeciding(null) }} />

      <ConfirmDialog open={!!ending} title="End this appointment?"
        text={ending ? `${ending.member?.name} will no longer be ${ending.position_label}. The history is kept.` : ''}
        confirmLabel="End term" onConfirm={() => end.mutate(ending)} onClose={() => setEnding(null)} />
      {end.isError && <p role="alert" className="mt-3 font-semibold text-link">{errorText(end.error)}</p>}
    </>
  )
}
