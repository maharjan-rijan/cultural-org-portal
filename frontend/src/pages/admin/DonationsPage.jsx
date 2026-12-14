import { useMemo, useState } from 'react'
import { useAuth } from '@/store/AuthContext'
import { can, scopeOf, seesAllBranches } from '@/config/permissions'
import { METHODS, PURPOSES, asOptions, npr, sampleDonations } from '@/features/finance/financeData'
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
 * Donations. RBAC matrix: treasurer / branch treasurer create, read, update, delete; admin and the general secretary read only.
 * Sample data in memory (frontend only for now).
 */
export default function DonationsPage() {
  const { user } = useAuth()
  const scope = scopeOf(user, 'donations')
  const mayCreate = can(user, 'donations.create') && scope !== 'self', mayUpdate = can(user, 'donations.update'), mayDelete = can(user, 'donations.delete')
  const branchName = user?.branch?.name

  const store = useRecords(sampleDonations)
  const [status, setStatus] = useState('all')
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)

  const mine = useMemo(() => store.rows.filter((r) => scope === 'all' || r.branch === branchName), [store.rows, scope, branchName])
  const shown = mine.filter((r) => (status === 'all' || r.status === status)
    && (!q.trim() || `${r.donor} ${r.receipt} ${r.purpose}`.toLowerCase().includes(q.trim().toLowerCase())))
  const received = mine.filter((r) => r.status === 'received').reduce((s, r) => s + r.amount, 0)
  const pending = mine.filter((r) => r.status === 'pending').length

  const fields = [
    { name: 'donor', label: 'Donor name', required: true },
    ...(seesAllBranches(user) ? [{ name: 'branch', label: 'Branch', required: true }] : []),
    { name: 'purpose', label: 'Purpose', type: 'select', options: asOptions(PURPOSES), required: true },
    { name: 'amount', label: 'Amount (NPR)', type: 'number', required: true },
    { name: 'method', label: 'Received by', type: 'select', options: asOptions(METHODS), required: true },
    { name: 'status', label: 'Status', type: 'select', options: asOptions(['received', 'pending']), required: true },
    { name: 'date', label: 'Date', type: 'date', required: true },
    { name: 'note', label: 'Note', type: 'textarea', rows: 2 },
  ]

  const save = (values) => {
    const row = { ...values, amount: Number(values.amount) || 0, branch: values.branch ?? branchName ?? '' }
    if (editing === 'new') store.add({ ...row, receipt: nextReceipt(store.rows, 'DN') })
    else store.edit(editing.id, row)
    setEditing(null)
  }

  const columns = [
    { key: 'receipt', header: 'Receipt' },
    { key: 'donor', header: 'Donor' },
    ...(scope === 'all' ? [{ key: 'branch', header: 'Branch' }] : []),
    { key: 'purpose', header: 'Purpose' },
    { key: 'amount', header: 'Amount', render: (r) => npr(r.amount), className: 'whitespace-nowrap' },
    { key: 'method', header: 'Received by' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'date', header: 'Date' },
    ...(mayUpdate || mayDelete ? [{
      key: 'actions', header: 'Actions',
      render: (r) => (
        <ActionMenu name={r.donor} items={[
          { label: 'Mark as received', show: mayUpdate && r.status === 'pending', onClick: () => store.edit(r.id, { status: 'received', date: today() }) },
          { label: 'Edit', show: mayUpdate, onClick: () => setEditing(r) },
          { label: 'Delete', show: mayDelete, onClick: () => setRemoving(r) },
        ]} />
      ),
    }] : []),
  ]

  return (
    <>
      <DashHeader title="Donations" subtitle={scope === 'branch' ? `Donations to ${branchName ?? 'your branch'}` : 'Donations to every branch'}>
        {mayCreate && <Button size="md" onClick={() => setEditing('new')}>Record a donation</Button>}
      </DashHeader>

      <p role="note" className="mb-5 rounded-xl bg-soft px-4 py-3 text-sm text-muted">
        Sample data for now. Changes stay in this browser tab and are not saved to the server.
        {!mayUpdate && ' Your role can read donations but not change them.'}
      </p>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Received" value={npr(received)} icon="card" />
        <StatCard label="Waiting to clear" value={pending} icon="clipboard" />
        <StatCard label="Donations" value={mine.length} icon="users" />
      </div>

      <div className="mb-5 flex flex-col gap-4">
        <SearchField value={q} onChange={setQ} label="Search donations" placeholder="Search by donor, receipt or purpose" />
        <FilterChips label="Filter by status" value={status} onChange={setStatus} options={['all', 'received', 'pending']} />
      </div>

      <DataTable caption="Donations" rows={shown} columns={columns} empty="No donations match this filter." />

      {editing && (
        <ContentFormDialog key={editing === 'new' ? 'new' : editing.id} open title={editing === 'new' ? 'Record a donation' : 'Edit donation'}
          fields={fields} item={editing === 'new' ? { status: 'received', date: today(), branch: branchName ?? '' } : editing}
          onSave={save} onClose={() => setEditing(null)} />
      )}
      <ConfirmDialog open={!!removing} title="Delete this donation?" confirmLabel="Delete"
        text={removing ? `${removing.donor} - ${npr(removing.amount)} will be removed.` : ''}
        onConfirm={() => { store.remove(removing.id); setRemoving(null) }} onClose={() => setRemoving(null)} />
    </>
  )
}
