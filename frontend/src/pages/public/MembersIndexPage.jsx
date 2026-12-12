import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import Card from '@/components/ui/Card'
import Icon from '@/components/ui/Icon'
import { roles } from '@/features/members/membersData'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Members' }]

export default function MembersIndexPage() {
  return (
    <>
      <SeoHead title="Members" description="Meet the people who make our organization." />
      <PageHeader title="Our members" native="हाम्रा सदस्यहरू" subtitle="Organizers, office managers, advisors and executive members of each branch." crumbs={crumbs} />
      <Section>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {roles.map((r) => (
            <li key={r.key}>
              <Card to={`/members/${r.key}`} className="flex h-full flex-col gap-2 p-7">
                <h2 className="font-head text-2xl font-bold">{r.title}</h2>
                <p className="font-deva text-muted">{r.native}</p>
                <p className="leading-relaxed text-muted">{r.blurb}</p>
                <span className="mt-auto inline-flex min-h-11 items-center gap-2 pt-2 font-bold text-link">View list <Icon name="arrowRight" size={18} strokeWidth={2} /></span>
              </Card>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
