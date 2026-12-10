import { useState } from 'react'
import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import { posts } from '@/features/dashboard/dashboardData'
import { cx } from '@/utils/cx'

const filters = ['all', 'draft', 'review', 'published']

export default function ContentPage() {
  const [status, setStatus] = useState('all')
  const rows = posts.filter((p) => status === 'all' || p.status === status)

  return (
    <>
      <DashHeader title="News and content" subtitle="Posts move from draft to review to published." />
      <div role="group" aria-label="Filter by status" className="mb-5 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button key={f} type="button" aria-pressed={status === f} onClick={() => setStatus(f)}
            className={cx('min-h-11 rounded-full border px-4 text-sm font-semibold capitalize', status === f ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface')}>{f}</button>
        ))}
      </div>
      <DataTable caption="Posts" rows={rows} columns={[
        { key: 'title', header: 'Title' },
        { key: 'category', header: 'Category' },
        { key: 'author', header: 'Author' },
        { key: 'date', header: 'Date' },
        { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]} />
    </>
  )
}
