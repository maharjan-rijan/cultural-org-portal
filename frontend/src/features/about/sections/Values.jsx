import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import RichInline from '../../../components/common/RichInline'
import RichText from '../../../components/common/RichText'

export default function Values({ items }) {
  return (
    <Section innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="मूल्य · Our values" title="What we stand for" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((v, i) => (
          <li key={i} className="flex flex-col gap-2 rounded-2xl bg-soft p-6">
            <span className="font-head text-3xl font-bold text-link">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="font-head text-xl font-bold"><RichInline html={v.title} /></h3>
            <RichText html={v.text} className="text-[15px] leading-relaxed text-muted" />
          </li>
        ))}
      </ul>
    </Section>
  )
}
