import { Link } from 'react-router-dom'
import { useAuth } from '@/store/AuthContext'
import DashHeader from '@/components/dashboard/DashHeader'
import Panel from '@/components/dashboard/Panel'
import StatusBadge from '@/components/dashboard/StatusBadge'
import Button from '@/components/ui/Button'
import MemberCard from '@/features/dashboard/member/MemberCard'
import { myEvents, myMembership, notices } from '@/features/dashboard/dashboardData'

export default function MemberOverviewPage() {
  const { user } = useAuth()
  const m = myMembership
  const renewSoon = m.daysLeft <= 60

  return (
    <>
      <DashHeader title={`Namaste, ${user?.name ?? ''}`} subtitle="Your membership at a glance." />

      {renewSoon && (
        <div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-soft p-4">
          <p><strong>Your membership expires in {m.daysLeft} days.</strong> Renew now to keep your benefits.</p>
          <Button size="md">Renew membership</Button>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-6">
          <MemberCard name={user?.name ?? 'Member'} membership={m} />
          <Panel title="Membership">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div><dt className="text-sm text-muted">Status</dt><dd><StatusBadge status={m.status} /></dd></div>
              <div><dt className="text-sm text-muted">Member since</dt><dd className="font-semibold">{m.since}</dd></div>
              <div><dt className="text-sm text-muted">Branch</dt><dd className="font-semibold">{m.branch}</dd></div>
              <div><dt className="text-sm text-muted">Valid until</dt><dd className="font-semibold">{m.validUntil}</dd></div>
            </dl>
            <Link to="/member/profile" className="mt-4 inline-flex min-h-11 items-center font-bold text-link">Update my details</Link>
          </Panel>
        </div>

        <div className="flex flex-col gap-6">
          <Panel title="Upcoming events" action={{ to: '/news', label: 'All news' }}>
            <ul className="flex flex-col gap-4">
              {myEvents.map((e) => (
                <li key={e.id} className="flex flex-col"><span className="font-semibold">{e.title}</span><span className="text-sm text-muted">{e.date} · {e.place}</span></li>
              ))}
            </ul>
          </Panel>
          <Panel title="Notices">
            <ul className="flex flex-col gap-3">
              {notices.map((n) => <li key={n} className="border-l-2 border-primary pl-3">{n}</li>)}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  )
}
