import { useQuery } from '@tanstack/react-query'
import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import PersonCard from '../../../components/common/PersonCard'
import { committeeApi } from '@/api/committee'

/** Office bearers of the central committee, read from the database. Hidden until there are some. */
export default function Leadership() {
  const { data } = useQuery({ queryKey: ['committee', 'central'], queryFn: committeeApi.central })
  const leaders = data?.groups.find((g) => g.key === 'office-bearers')?.members ?? []
  if (!leaders.length) return null

  return (
    <Section tone="surface" innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="नेतृत्व · Leadership" title="Current committee" actionLabel="All committees and past terms" actionTo="/committee" />
      <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
        {leaders.map((p) => <PersonCard key={p.id} person={p} />)}
      </div>
    </Section>
  )
}
