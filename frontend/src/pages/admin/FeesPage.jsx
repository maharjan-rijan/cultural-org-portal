import { useMemo, useState } from 'react'
import { useAuth } from '@/store/AuthContext'
import { can, scopeOf, seesAllBranches } from '@/config/permissions'
import { FEE_STATUSES, METHODS, YEARS, asOptions, npr, sampleFees } from '@/features/finance/financeData'
import { nextReceipt, useRecords } from '@/features/finance/useRecords'
import ContentFormDialog from '@/features/dashboard/content/ContentFormDialog'
import DashHeader from '@/components/dashboard/DashHeader'
import StatCard from '@/components/dashboard/StatCard'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import ActionMenu from '@/components/dashboard/ActionMenu'
import ConfirmDialog from '@/components/dashboard/ConfirmDialog'
import FilterChips from '@/components/dashboard/FilterChips'
import SearchField from '@/components/form/SearchField'
import Button from '@/components/ui/Button'

const today = () => new Date().toISOString().slice(0, 10)

/**
 * Membership fees. What each role may do comes from the RBAC matrix:
 *   treasurer / branch treasurer: create, read, update, delete    membership officer: read, update
 *   admin, general secretary, branch chairperson: read only      branch roles see their own branch
 * Sample data in memory (frontend only for now).
 */
export default function FeesPage() {
  const { user } = useAuth()
  const scope = scopeOf(user, 'fees')
  const mayCreate = can(user, 'fees.create'), mayUpdate = can(user, 'fees.update'), mayDelete = can(user, 'fees.delete')
  const branchName = user?.branch?.name

  const store = useRecords(sampleFees)
  const [status, setStatus] = useState('all')
  const [year, setYear] = useState('2026')
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | row
  const [removing, setRemoving] = useState(null)

  const mine = useMemo(() => store.rows.filter((r) => scope === 'all' || r.branch === branchName), [store.rows, scope, branchName])
  const inYear = mine.filter((r) => r.year === year)
  const shown = inYear.filter((r) => (status === 'all' || r.status === status)
    && (!q.trim() || `${r.member} ${r.member_no} ${r.receipt}`.toLowerCase().includes(q.trim().toLowerCase())))

  const collected = inYear.filter((r) => r.status === 'paid').reduce((s, r) => s + r.amount, 0)
  const dueCount = inYear.filter((r) => r.status === 'due').length

  const fields = [
    { name: 'member', label: 'Member name', required: true },
    { name: 'member_no', label: 'Member number', required: true },
    ...(seesAllBranches(user) ? [{ name: 'branch', label: 'Branch', required: true }] : []),
    { name: 'year', label: 'Fee year', type: 'select', options: asOptions(YEARS), required: true },
    { name: 'amount', label: 'Amount (NPR)', type: 'number', required: true },
    { name: 'method', label: 'Paid by', type: 'select', options: [{ value: '', label: 'Not paid yet' }, ...asOptions(METHODS)] },
    { name: 'status', label: 'Status', type: 'select', options: asOptions(FEE_STATUSES), required: true },
    { name: 'date', label: 'Date paid', type: 'date' },
  ]

  const save = (values) => {
    const row = { ...values, amount: Number(values.amount) || 0, branch: values.branch ?? branchName ?? '' }
    if (row.status === 'paid' && !row.date) row.date = today()
    if (editing === 'new') store.add({ ...row, receipt: row.status === 'due' ? '' : nextReceipt(store.rows, 'MF') })
    else store.edit(editing.id, { ...row, receipt: editing.receipt || (row.status === 'due' ? '' : nextReceipt(store.rows, 'MF')) })
    setEditing(null)
  }

  const columns = [
    { key: 'receipt', header: 'Receipt', render: (r) => r.receipt || '-' },
    { key: 'member', header: 'Member', render: (r) => <span>{r.member}<span className="block text-xs font-normal text-muted">{r.member_no}</span></span> },
    ...(scope === 'all' ? [{ key: 'branch', header: 'Branch' }] : []),
    { key: 'year', header: 'Year' },
    { key: 'amount', header: 'Amount', render: (r) => npr(r.amount), className: 'whitespace-nowrap' },
    { key: 'method', header: 'Paid by', render: (r) => r.method || '-' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'date', header: 'Date', render: (r) => r.date || '-' },
    ...(mayUpdate || mayDelete ? [{
      key: 'actions', header: 'Actions',
      render: (r) => (
        <ActionMenu name={r.member} items={[
          { label: 'Mark as paid', show: mayUpdate && r.status === 'due', onClick: () => store.edit(r.id, { status: 'paid', method: r.method || 'Cash', date: today(), receipt: r.receipt || nextReceipt(store.rows, 'MF') }) },
          { label: 'Edit', show: mayUpdate, onClick: () => setEditing(r) },
          { label: 'Delete', show: mayDelete, onClick: () => setRemoving(r) },
        ]} />
      ),
    }] : []),
  ]

  return (
    <>
      <DashHeader title="Membership fees" subtitle={scope === 'branch' ? `Fees of ${branchName ?? 'your branch'}` : 'Fees of every branch'}>
        {mayCreate && <Button size="md" onClick={() => setEditing('new')}>Record a fee</Button>}
      </DashHeader>

      <p role="note" className="mb-5 rounded-xl bg-soft px-4 py-3 text-sm text-muted">
        Sample data for now. Changes stay in this browser tab and are not saved to the server.
        {!mayUpdate && ' Your role can read fees but not change them.'}
      </p>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label={`Collected in ${year}`} value={npr(collected)} icon="card" />
        <StatCard label="Members with fees due" value={dueCount} icon="users" />
        <StatCard label="Records" value={inYear.length} icon="clipboard" />
      </div>

      <div className="mb-5 flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-[1fr_auto]">
          <SearchField value={q} onChange={setQ} label="Search fees" placeholder="Search by member, number or receipt" />
          <FilterChips label="Fee year" value={year} onChange={setYear} options={YEARS} />
        </div>
        <FilterChips label="Filter by status" value={status} onChange={setStatus} options={['all', ...FEE_STATUSES]} />
      </div>

      <DataTable caption="Membership fees" rows={shown} columns={columns} empty="No fee records match this filter." />

      {editing && (
        <ContentFormDialog key={editing === 'new' ? 'new' : editing.id} open title={editing === 'new' ? 'Record a fee' : 'Edit fee'}
          fields={fields} item={editing === 'new' ? { year, status: 'paid', amount: 500, branch: branchName ?? '' } : editing}
          onSave={save} onClose={() => setEditing(null)} />
      )}
      <ConfirmDialog open={!!removing} title="Delete this fee record?" confirmLabel="Delete"
        text={removing ? `${removing.member} - ${removing.year} (${npr(removing.amount)}) will be removed.` : ''}
        onConfirm={() => { store.remove(removing.id); setRemoving(null) }} onClose={() => setRemoving(null)} />
    </>
  )
}
