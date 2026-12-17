import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/store/AuthContext'
import { seesAllBranches as seesAll } from '@/config/permissions'
import { adminApi, errorText } from '@/api/admin'
import { downloadMembersCsv } from '@/api/messages'
import Button from '@/components/ui/Button'
import { useDebounced } from '@/features/dashboard/useDebounced'
import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import Pagination from '@/components/dashboard/Pagination'
import FilterChips from '@/components/dashboard/FilterChips'
import DetailDialog from '@/components/dashboard/DetailDialog'
import ConfirmDialog from '@/components/dashboard/ConfirmDialog'
import SearchField from '@/components/form/SearchField'
import SelectField from '@/components/form/SelectField'
import ActionMenu from '@/components/dashboard/ActionMenu'

/** Committee role(s) and appointed positions, otherwise General member. */
const positionText = (m) => [...m.roles.map((r) => r.label), ...m.positions.map((p) => p.label)].join(', ') || 'General member'

export default function MembersAdminPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const seesAllBranches = seesAll(user)

  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [branch, setBranch] = useState('')
  const [page, setPage] = useState(1)
  const [viewing, setViewing] = useState(null)
  const [changing, setChanging] = useState(null) // member to suspend / reactivate
  const search = useDebounced(q)

  const params = { page, q: search || undefined, branch_id: branch || undefined, status: status === 'all' ? undefined : status }
  const list = useQuery({ queryKey: ['members', params], queryFn: () => adminApi.members(params), placeholderData: keepPreviousData })
  const branches = useQuery({ queryKey: ['branches'], queryFn: adminApi.branches, enabled: seesAllBranches })

  const setStatusMut = useMutation({
    mutationFn: (m) => adminApi.setMemberStatus(m.id, m.status === 'active' ? 'suspended' : 'active'),
    onSuccess: () => { setChanging(null); qc.invalidateQueries({ queryKey: ['members'] }); qc.invalidateQueries({ queryKey: ['summary'] }) },
  })

  const renew = useMutation({
    mutationFn: (m) => adminApi.renewMember(m.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['members'] }),
  })

  const exportCsv = useMutation({ mutationFn: () => downloadMembersCsv({ q: search || undefined, branch_id: branch || undefined, status: status === 'all' ? undefined : status }) })
  const pick = (setter) => (v) => { setter(v); setPage(1) }
  const total = list.data?.meta?.total
  const branchOptions = [{ value: '', label: 'All branches' }, ...(branches.data ?? []).map((b) => ({ value: String(b.id), label: b.name }))]
  const suspending = changing?.status === 'active'

  const columns = [
    { key: 'member_no', header: 'Member no.' },
    { key: 'name', header: 'Name' },
    { key: 'branch', header: 'Branch', render: (m) => m.branch?.name ?? '-' },
    { key: 'positions', header: 'Position', render: (m) => positionText(m) },
    { key: 'phone', header: 'Phone', render: (m) => m.phone ?? '-' },
    { key: 'expires_at', header: 'Expires', render: (m) => m.expires_at ?? '-' },
    { key: 'status', header: 'Status', render: (m) => <StatusBadge status={m.membership === 'expired' ? 'expired' : m.status} /> },
    {
      key: 'actions', header: 'Actions',
      render: (m) => (
        <ActionMenu name={m.name} items={[
          { label: 'View details', onClick: () => setViewing(m) },
          { label: 'Renew for 1 year', show: m.can_renew, onClick: () => renew.mutate(m) },
          { label: m.status === 'active' ? 'Suspend' : 'Reactivate', show: m.can_manage, onClick: () => setChanging(m) },
        ]} />
      ),
    },
  ]

  return (
    <>
      <DashHeader title="Members"
        subtitle={`${total ?? '...'} member${total === 1 ? '' : 's'}${seesAllBranches || !user?.branch ? '' : ` in ${user.branch.name}`}`}>
        <Button size="md" variant="outline" disabled={exportCsv.isPending} onClick={() => exportCsv.mutate()}>{exportCsv.isPending ? 'Preparing...' : 'Export CSV'}</Button>
      </DashHeader>
      {exportCsv.isError && <p role="alert" className="mb-4 font-semibold text-link">Could not export the list. Try again.</p>}

      <div className="mb-5 flex flex-col gap-4">
        <div className={seesAllBranches ? 'grid gap-4 md:grid-cols-[1fr_260px]' : ''}>
          <SearchField value={q} onChange={pick(setQ)} label="Search members" placeholder="Search by name, email or member number" />
          {seesAllBranches && <SelectField label="Branch" value={branch} onChange={pick(setBranch)} options={branchOptions} className="[&>label]:sr-only" />}
        </div>
        <FilterChips label="Filter by status" value={status} onChange={pick(setStatus)} options={['all', 'active', 'suspended']} />
      </div>

      {list.isPending ? <p role="status" className="text-muted">Loading...</p>
        : list.isError ? <p role="alert" className="font-semibold text-link">{errorText(list.error)}</p>
        : <>
            <DataTable caption="Members" rows={list.data.data} columns={columns} empty="No members match this filter." />
            <Pagination meta={list.data.meta} onPage={setPage} />
          </>}

      <DetailDialog open={!!viewing} title={viewing?.name ?? ''} onClose={() => setViewing(null)}
        rows={viewing ? [
          ['Member no.', viewing.member_no], ['Status', viewing.status], ['Branch', viewing.branch?.name],
          ['Position', positionText(viewing)],
          ['Email', viewing.email], ['Phone', viewing.phone], ['Gender', viewing.gender], ['Occupation', viewing.occupation],
          ['Province', viewing.province], ['District', viewing.district], ['Member since', viewing.joined_at], ['Expires', viewing.expires_at], ['Address', viewing.address],
        ] : []} />

      <ConfirmDialog open={!!changing}
        title={suspending ? 'Suspend member?' : 'Reactivate member?'}
        text={changing ? (suspending ? `${changing.name} will be signed out and cannot sign in until reactivated.` : `${changing.name} can sign in again.`) : ''}
        confirmLabel={suspending ? 'Suspend' : 'Reactivate'}
        onConfirm={() => setStatusMut.mutate(changing)} onClose={() => setChanging(null)} />
      {renew.isError && <p role="alert" className="mt-3 font-semibold text-link">{errorText(renew.error)}</p>}
      {setStatusMut.isError && <p role="alert" className="mt-3 font-semibold text-link">{errorText(setStatusMut.error)}</p>}
    </>
  )
}
