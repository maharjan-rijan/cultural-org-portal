import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import Card from '../../../components/ui/Card'
import Icon from '../../../components/ui/Icon'
import { cx } from '../../../utils/cx'

export default function CulturePillars({ pillars }) {
  return (
    <Section innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="संस्कृति · Our culture" title="Three pillars we protect" />
      <div className="grid gap-5 md:grid-cols-3">
        {pillars.map((p) => (
          <Card key={p.title} to={p.to} className={cx('flex flex-col gap-3 rounded-[22px] border-t-[6px] p-7', p.borderClass)}>
            <Icon name={p.icon} size={32} className="text-link" />
            <h3 className="font-head text-2xl font-bold">
              {p.title} <span className="font-deva text-lg font-bold text-link">· {p.native}</span>
            </h3>
            <p className="text-base leading-relaxed text-muted">{p.text}</p>
            <span className="font-bold text-link">Learn more</span>
          </Card>
        ))}
      </div>
    </Section>
  )
}
