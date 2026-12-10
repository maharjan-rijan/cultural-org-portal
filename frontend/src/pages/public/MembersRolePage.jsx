import { Navigate, useParams } from 'react-router-dom'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import LinkTabs from '@/components/common/LinkTabs'
import MemberList from '@/features/members/MemberList'
import { membersByRole, roleByKey, roles } from '@/features/members/membersData'

const tabs = roles.map((r) => ({ to: `/members/${r.key}`, label: r.title }))

/** Route: /members/:role  (organizer | office-manager | advisor | executive | general | life) */
export default function MembersRolePage() {
  const { role } = useParams()
  const info = roleByKey[role]
  if (!info) return <Navigate to="/members" replace />

  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Members', to: '/members' }, { label: info.title }]

  return (
    <>
      <SeoHead title={info.title} description={info.blurb} />
      <PageHeader title={info.title} native={info.native} subtitle={info.blurb} crumbs={crumbs} />
      <Section innerClassName="flex flex-col gap-10">
        <LinkTabs items={tabs} label="Member types" />
        {/* key resets the filters when switching between member types */}
        <MemberList key={role} members={membersByRole[role]} variant={info.view} />
      </Section>
    </>
  )
}
