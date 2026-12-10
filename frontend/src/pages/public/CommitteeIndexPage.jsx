import { Link } from 'react-router-dom'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import Card from '@/components/ui/Card'
import Icon from '@/components/ui/Icon'
import { levels } from '@/features/committee/committeeData'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Committee' }]

export default function CommitteeIndexPage() {
  return (
    <>
      <SeoHead title="Committee" description="Our committees from the center to the local level." />
      <PageHeader title="Our committees" native="हाम्रा समितिहरू" subtitle="From the central committee to every local unit, find who leads and how to reach them." crumbs={crumbs} />

      <Section>
        <ul className="grid gap-6 sm:grid-cols-2">
          {levels.map((l, i) => (
            <li key={l.key}>
              <Link to={`/committee/${l.key}`} className="group block h-full">
                <Card className="flex h-full flex-col gap-3 p-7 transition group-hover:-translate-y-1 group-hover:shadow-xl">
                  <span className="font-head text-4xl font-bold text-primary">{String(i + 1).padStart(2, '0')}</span>
                  <h2 className="font-head text-2xl font-bold">{l.title}</h2>
                  <p className="font-deva text-muted">{l.native}</p>
                  <p className="leading-relaxed text-muted">{l.blurb}</p>
                  <span className="mt-auto inline-flex min-h-11 items-center gap-2 font-bold text-link">
                    View committee <Icon name="arrowRight" size={18} strokeWidth={2} />
                  </span>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
