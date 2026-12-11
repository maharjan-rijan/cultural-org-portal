import { useAuth } from '@/store/AuthContext'
import DashHeader from '@/components/dashboard/DashHeader'
import Panel from '@/components/dashboard/Panel'
import StatusBadge from '@/components/dashboard/StatusBadge'
import Button from '@/components/ui/Button'

/** "My membership": now a page in the sidebar (no separate member dashboard). */
export default function MemberOverviewPage() {
  const { user } = useAuth()
  const isMember = !!user?.member_no

  return (
    <>
      <DashHeader title={`Namaste, ${user?.name ?? ''}`} subtitle="Your membership at a glance." />

      {isMember ? (
        <Panel title="Membership" className="max-w-[640px]">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div><dt className="text-sm text-muted">Member number</dt><dd className="font-head text-2xl font-bold">{user.member_no}</dd></div>
            <div><dt className="text-sm text-muted">Status</dt><dd><StatusBadge status={user.status} /></dd></div>
            <div><dt className="text-sm text-muted">Branch</dt><dd className="font-semibold">{user.branch?.name ?? '-'}</dd></div>
            <div><dt className="text-sm text-muted">Email</dt><dd className="break-words font-semibold">{user.email}</dd></div>
          </dl>
          <Button to="/member/profile" size="md" variant="outline" className="mt-5">Update my details</Button>
        </Panel>
      ) : (
        <Panel title="You are not a member yet" className="max-w-[640px]">
          <p className="mb-4 text-muted">Apply to your nearest branch. When the branch admin approves, your member number appears here.</p>
          <Button to="/membership/apply" size="md">Apply for membership</Button>
        </Panel>
      )}
    </>
  )
}
