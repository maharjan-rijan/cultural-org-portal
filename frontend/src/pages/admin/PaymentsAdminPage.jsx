import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatCard from '@/components/dashboard/StatCard'
import StatusBadge from '@/components/dashboard/StatusBadge'
import { payments } from '@/features/dashboard/dashboardData'

const npr = (n) => `NPR ${n.toLocaleString('en-IN')}`

export default function PaymentsAdminPage() {
  const paid = payments.filter((p) => p.status === 'paid')
  const total = paid.reduce((s, p) => s + p.amount, 0)
  const pendingTotal = payments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0)

  return (
    <>
      <DashHeader title="Payments" subtitle="Membership fees and donations." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Collected" value={npr(total)} icon="wallet" />
        <StatCard label="Pending" value={npr(pendingTotal)} icon="clipboard" />
        <StatCard label="Transactions" value={payments.length} icon="card" />
      </div>
      <DataTable caption="Payments" rows={payments} columns={[
        { key: 'receipt', header: 'Receipt' },
        { key: 'member', header: 'Member' },
        { key: 'purpose', header: 'Purpose' },
        { key: 'amount', header: 'Amount', render: (r) => npr(r.amount) },
        { key: 'method', header: 'Method' },
        { key: 'date', header: 'Date' },
        { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]} />
    </>
  )
}
