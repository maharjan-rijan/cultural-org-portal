import { useState } from 'react'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import MembershipForm from '@/features/membership/MembershipForm'
import MembershipAside from '@/features/membership/MembershipAside'
import ApplicationSuccess from '@/features/membership/ApplicationSuccess'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Membership' }, { label: 'Apply' }]

export default function MembershipApplyPage() {
  const [done, setDone] = useState(null)

  return (
    <>
      <SeoHead title="Apply for membership" description="Join your community. Apply for membership online." />
      <PageHeader title="Apply for membership" native="सदस्यताका लागि आवेदन" subtitle="Join your community in a few simple steps." crumbs={crumbs} />

      <Section innerClassName="grid gap-10 lg:grid-cols-[1.4fr_.8fr]">
        <div className="relative rounded-3xl border border-line bg-surface p-[clamp(24px,4vw,40px)]">
          {done ? <ApplicationSuccess {...done} /> : <MembershipForm onDone={setDone} />}
        </div>
        <MembershipAside />
      </Section>
    </>
  )
}
