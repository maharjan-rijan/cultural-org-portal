import { Link } from 'react-router-dom'
import { useAuth } from '@/store/AuthContext'
import { can, roleLabel } from '@/config/permissions'
import DashHeader from '@/components/dashboard/DashHeader'
import Panel from '@/components/dashboard/Panel'
import StatCard from '@/components/dashboard/StatCard'
import BarChart from '@/components/dashboard/BarChart'
import DataTable from '@/components/dashboard/DataTable'
import StatusBadge from '@/components/dashboard/StatusBadge'
import { activity, applications, byProvince, growth, stats } from '@/features/dashboard/dashboardData'

// Which stat cards each permission may see
const cards = [
  { permission: 'members.view', label: 'Total members', value: stats.members.toLocaleString(), icon: 'users', note: '+236 this month' },
  { permission: 'applications.manage', label: 'Pending applications', value: stats.pendingApplications, icon: 'clipboard', note: 'Waiting for review' },
  { permission: 'posts.manage', label: 'Published posts', value: stats.publishedPosts, icon: 'news', note: '3 waiting for review' },
  { permission: 'payments.view', label: 'Revenue this month', value: stats.revenue, icon: 'wallet', note: `${stats.overduePayments} overdue renewals` },
]

const quick = [
  { permission: 'applications.manage', label: 'Review applications', to: '/admin/applications' },
  { permission: 'posts.manage', label: 'Manage news and content', to: '/admin/content' },
  { permission: 'payments.view', label: 'View payments', to: '/admin/payments' },
  { permission: 'users.manage', label: 'Manage users and roles', to: '/admin/users' },
  { permission: 'members.view', label: 'Browse members', to: '/admin/members' },
]

export default function AdminOverviewPage() {
  const { user } = useAuth()
  const visibleCards = cards.filter((c) => can(user, c.permission))
  const actions = quick.filter((q) => can(user, q.permission))
  const recent = applications.slice(0, 5)

  return (
    <>
      <DashHeader title={`Welcome, ${user?.name ?? ''}`} subtitle={`Signed in as ${roleLabel(user)}`} />

      {visibleCards.length > 0 && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {visibleCards.map((c) => <StatCard key={c.label} {...c} />)}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-6">
          {can(user, 'members.view') && (
            <>
              <Panel title="New members per month"><BarChart data={growth} title="New members per month" /></Panel>
              <Panel title="Members by province"><BarChart data={byProvince} title="Members by province" /></Panel>
            </>
          )}
          {can(user, 'applications.manage') && (
            <Panel title="Latest applications" action={{ to: '/admin/applications', label: 'View all' }}>
              <DataTable caption="Latest membership applications" rows={recent} columns={[
                { key: 'name', header: 'Applicant' },
                { key: 'branch', header: 'Branch' },
                { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
              ]} />
            </Panel>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <Panel title="Quick actions">
            {actions.length ? (
              <ul className="flex flex-col gap-1">
                {actions.map((a) => <li key={a.to}><Link to={a.to} className="flex min-h-11 items-center rounded-xl px-3 font-semibold hover:bg-soft">{a.label}</Link></li>)}
              </ul>
            ) : <p className="text-muted">No actions for your role yet.</p>}
          </Panel>
          <Panel title="Recent activity">
            <ul className="flex flex-col gap-4">
              {activity.map((a) => (
                <li key={a.id} className="border-l-2 border-line pl-4"><p>{a.text}</p><p className="text-xs text-muted">{a.time}</p></li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  )
}
