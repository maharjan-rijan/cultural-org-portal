import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/store/AuthContext'
import { executiveApi } from '@/api/executive'
import { errorText } from '@/api/admin'
import DashHeader from '@/components/dashboard/DashHeader'
import Panel from '@/components/dashboard/Panel'
import StatusBadge from '@/components/dashboard/StatusBadge'
import Button from '@/components/ui/Button'

const when = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : null)

function Row({ label, children }) {
  if (!children) return null
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="whitespace-pre-line break-words font-semibold">{children}</dd>
    </div>
  )
}

/** Sidebar page for a general member: apply to be an executive member and follow the application. */
export default function ExecutiveApplicationPage() {
  const { user } = useAuth()
  const isMember = !!user?.member_no
  const mine = useQuery({ queryKey: ['executive-application'], queryFn: executiveApi.mine, enabled: isMember })
  const a = mine.data
  const open = a && ['pending', 'interview'].includes(a.status)

  return (
    <>
      <DashHeader title="Executive member application" subtitle="Apply to join the executive committee. The secretary of the central committee reviews it." />

      {!isMember ? (
        <Panel title="Members only" className="max-w-[640px]">
          <p className="mb-4 text-muted">Only members can apply to be an executive member. Fill up the membership form first.</p>
          <Button to="/membership/apply" size="md">Fill membership form</Button>
        </Panel>
      ) : mine.isPending ? (
        <p role="status" className="text-muted">Loading...</p>
      ) : mine.isError ? (
        <p role="alert" className="font-semibold text-link">{errorText(mine.error)}</p>
      ) : (
        <div className="grid max-w-[900px] gap-6">
          {a && (
            <Panel title="Your latest application">
              <dl className="grid gap-4 sm:grid-cols-2">
                <Row label="Reference">{a.reference}</Row>
                <div>
                  <dt className="text-sm text-muted">Status</dt>
                  <dd><StatusBadge status={a.status} /></dd>
                </div>
                <Row label="Proposed position">{a.position}</Row>
                <Row label="Committee level">{a.committee_level}</Row>
                <Row label="Submitted">{when(a.submitted_at)}</Row>
              </dl>

              {a.status === 'pending' && <p className="mt-4 text-muted">The secretary has been told. You will get an email with the interview date and time.</p>}

              {a.interview_at && a.status === 'interview' && (
                <div className="mt-4 rounded-xl bg-soft p-4">
                  <h3 className="mb-2 font-head text-lg font-bold">Your interview</h3>
                  <dl className="grid gap-3 sm:grid-cols-2">
                    <Row label="When">{when(a.interview_at)}</Row>
                    <Row label="Where">{a.interview_venue}</Row>
                    <Row label="Note">{a.interview_note}</Row>
                  </dl>
                </div>
              )}

              {a.status === 'approved' && <p className="mt-4 font-semibold">Approved. You are now an executive member. Sign in again if your menu has not changed yet.</p>}
              {a.status === 'rejected' && (
                <div className="mt-4 rounded-xl bg-soft p-4">
                  <h3 className="mb-1 font-head text-lg font-bold">Not approved</h3>
                  <p className="text-muted">Reason: {a.decision_reason || 'not given'}</p>
                </div>
              )}
            </Panel>
          )}

          {!open && (
            <Panel title={a ? 'Apply again' : 'Apply to be an executive member'}>
              <p className="mb-4 text-muted">
                The form asks for your position, experience and contribution. Your name, contact details, address and branch are filled in from your profile.
              </p>
              <Button to="/membership/apply/executive" size="md">Fill executive member form</Button>
            </Panel>
          )}
        </div>
      )}
    </>
  )
}
