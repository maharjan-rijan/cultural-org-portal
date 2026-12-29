import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import Card from '../../../components/ui/Card'
import Icon from '../../../components/ui/Icon'
import RichInline from '../../../components/common/RichInline'
import RichText from '../../../components/common/RichText'

export default function VisionMission({ items }) {
  return (
    <Section tone="surface" innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="दिशा · Our direction" title="What guides our work" />
      <div className="grid gap-5 md:grid-cols-3">
        {items.map((item, i) => (
          <Card key={i} tone="bg" className="flex flex-col gap-3 rounded-[22px] p-7">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-[14px] bg-soft text-link">
              <Icon name={item.icon ?? 'sun'} />
            </span>
            <h3 className="font-head text-2xl font-bold">
              <RichInline html={item.title} />
              {item.native && <span className="font-deva text-lg font-bold text-link"> · <RichInline html={item.native} /></span>}
            </h3>
            {item.text && <RichText html={item.text} className="leading-relaxed text-muted" />}
            {item.list?.length > 0 && (
              <ul className="flex flex-col gap-2 text-[15px] leading-snug text-muted">
                {item.list.map((li, j) => (
                  <li key={j} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <span><RichInline html={li} /></span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        ))}
      </div>
    </Section>
  )
}
