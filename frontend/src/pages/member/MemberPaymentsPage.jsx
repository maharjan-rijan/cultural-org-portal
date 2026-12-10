import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import { myPayments } from '@/features/dashboard/dashboardData'

export default function MemberPaymentsPage() {
  return (
    <>
      <DashHeader title="My payments" subtitle="Your membership fees and donations." />
      <DataTable caption="My payments" rows={myPayments} columns={[
        { key: 'receipt', header: 'Receipt' },
        { key: 'purpose', header: 'Purpose' },
        { key: 'amount', header: 'Amount', render: (r) => `NPR ${r.amount.toLocaleString('en-IN')}` },
        { key: 'method', header: 'Method' },
        { key: 'date', header: 'Date' },
        { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]} />
    </>
  )
}
