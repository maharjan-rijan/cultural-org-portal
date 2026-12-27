import { adminApi } from '@/api/admin'
import ApplicationReviewPage from '@/features/dashboard/admin/ApplicationReviewPage'

/**
 * Membership applications. The membership officer of a branch sees the forms sent to that branch and uses
 * Action > Interview, Approve or Reject. An admin sees every branch but can only look.
 */
const config = {
  kind: 'general',
  queryKey: 'applications',
  title: 'Membership applications',
  searchPlaceholder: 'Search by name, email or reference',
  subtitleCan: 'Forms sent to your branch. Use Action to set an interview, then approve or reject.',
  subtitleLook: 'You can review every application. The membership officer of each branch decides.',
  decidePermission: 'applications.decide',
  branchFilter: true,
  list: adminApi.applications,
  schedule: adminApi.scheduleInterview,
  decide: adminApi.decideApplication,
  approveTitle: 'Approve application?',
  approveText: (r) => `${r.name} becomes a member of ${r.branch?.name}. A login is created and a password link is sent by email.`,
}

export default function ApplicationsPage() {
  return <ApplicationReviewPage config={config} />
}
