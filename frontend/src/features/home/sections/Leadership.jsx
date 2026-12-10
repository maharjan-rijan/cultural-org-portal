import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import PersonCard from '../../../components/common/PersonCard'

export default function Leadership({ leaders }) {
  return (
    <Section tone="surface" innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="नेतृत्व · Leadership" title="Current committee" actionLabel="All committees and past terms" actionTo="/committee" />
      <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
        {leaders.map((p, i) => <PersonCard key={`${p.position}-${i}`} person={p} />)}
      </div>
    </Section>
  )
}
