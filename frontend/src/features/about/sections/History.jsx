import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import Timeline from '../../../components/data/Timeline'

export default function History({ items }) {
  return (
    <Section tone="surface" innerClassName="grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
      <div className="lg:sticky lg:top-8 lg:self-start">
        <SectionHeading eyebrow="इतिहास · Our journey" title="How we got here" />
        <p className="mt-4 max-w-[400px] text-[17px] leading-relaxed text-muted">
          A short look at the milestones that shaped our federation.
        </p>
      </div>
      <Timeline items={items} />
    </Section>
  )
}
