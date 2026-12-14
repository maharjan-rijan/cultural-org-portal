import { Link } from 'react-router-dom'
import { useAuth } from '@/store/AuthContext'
import { npr } from '@/features/finance/financeData'
import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import Button from '@/components/ui/Button'

// Read only: a member sees their own fees (RBAC matrix: Membership fees = R (self)). Sample rows until the API exists.
const sample = (user) => [
  { id: 1, year: '2027', amount: 500, status: 'due', receipt: '', date: '' },
  { id: 2, year: '2026', amount: 500, status: 'paid', receipt: 'MF-0001', date: '2026-01-12' },
  { id: 3, year: '2025', amount: 500, status: 'paid', receipt: 'MF-0090', date: '2025-01-18' },
].map((r) => ({ ...r, member: user?.name }))

export default function MyFeesPage() {
  const { user } = useAuth()
  const rows = sample(user)
  const columns = [
    { key: 'year', header: 'Year' },
    { key: 'amount', header: 'Amount', render: (r) => npr(r.amount) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'receipt', header: 'Receipt', render: (r) => r.receipt || '-' },
    { key: 'date', header: 'Paid on', render: (r) => r.date || '-' },
  ]
  return (
    <>
      <DashHeader title="My membership fees" subtitle="Your yearly membership fee and receipts.">
        <Button to="/donate" size="md" variant="outline">Make a donation</Button>
      </DashHeader>
      <p role="note" className="mb-5 rounded-xl bg-soft px-4 py-3 text-sm text-muted">
        Sample data for now. To pay a fee, contact your branch treasurer; online payment is not connected yet.
      </p>
      <DataTable caption="My membership fees" rows={rows} columns={columns} />
      <p className="mt-4 text-sm text-muted">Questions about a payment? <Link to="/contact" className="font-semibold text-link underline">Contact us</Link>.</p>
    </>
  )
}
