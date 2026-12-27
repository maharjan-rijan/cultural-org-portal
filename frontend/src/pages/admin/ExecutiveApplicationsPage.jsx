import { adminApi } from '@/api/admin'
import ApplicationReviewPage from '@/features/dashboard/admin/ApplicationReviewPage'

/**
 * Executive member applications. The secretary of the central committee uses Action > Interview, Approve or Reject.
 * The admin, chairperson, vice-chairperson and general secretary can look but not decide.
 */
const config = {
  kind: 'executive',
  queryKey: 'executive-applications',
  title: 'Executive member applications',
  searchPlaceholder: 'Search by name, email, member number or reference',
  subtitleCan: 'Applications from members. Use Action to set an interview, then approve or reject.',
  subtitleLook: 'You can review every application. The secretary of the central committee decides.',
  decidePermission: 'executive-applications.decide',
  branchFilter: false,
  list: adminApi.executiveApplications,
  schedule: adminApi.scheduleExecutiveInterview,
  decide: adminApi.decideExecutiveApplication,
  nameCell: (r) => <span>{r.name}<span className="block text-xs font-normal text-muted">{r.member_no}</span></span>,
  extraColumns: [{ key: 'position', header: 'Proposed position' }],
  approveTitle: 'Approve executive member?',
  approveText: (r) => `${r.name} becomes an executive member of the central committee and can see members of every branch.`,
}

export default function ExecutiveApplicationsPage() {
  return <ApplicationReviewPage config={config} />
}
