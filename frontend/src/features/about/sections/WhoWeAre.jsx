import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import PictureSlot from '../../../components/common/PictureSlot'
import RichInline from '../../../components/common/RichInline'
import RichText from '../../../components/common/RichText'

/** image: the Community photo chosen by the super admin (shows a placeholder until one is chosen). */
export default function WhoWeAre({ content, image }) {
  const { eyebrow, title, paragraphs = [], facts = [] } = content
  return (
    <Section innerClassName="grid items-center gap-12 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-5">
        <SectionHeading eyebrow={<RichInline html={eyebrow} />} title={<RichInline html={title} />} />
        {paragraphs.map((p, i) => (
          <RichText key={i} html={p} className="text-[17px] leading-[1.75] text-muted" />
        ))}
        <dl className="mt-2 grid grid-cols-3 gap-3">
          {facts.map((f) => (
            <div key={f.key ?? f.label} className="flex flex-col rounded-2xl border border-line bg-surface p-4 text-center">
              <dt className="order-2 text-[13px] font-semibold text-muted">{f.label}</dt>
              <dd className="font-head text-[clamp(22px,3vw,30px)] font-bold text-link">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative">
        {/* offset frame behind the photo */}
        <div aria-hidden="true" className="absolute -bottom-3 -right-3 h-full w-full rounded-3xl border-2 border-primary" />
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
          <PictureSlot src={image?.url} alt={image?.caption || 'Our community'} label="Community photo" />
        </div>
      </div>
    </Section>
  )
}
