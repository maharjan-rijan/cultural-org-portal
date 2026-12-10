import PictureSlot from '@/components/common/PictureSlot'
import Section from '@/components/common/Section'
import Icon from '@/components/ui/Icon'
import { cx } from '@/utils/cx'
import { topics } from '@/features/culture/cultureData'

/** Alternating image / text blocks, one per topic. Each has an id for the in-page chips. */
export default function CultureTopics() {
  return (
    <>
      {topics.map((t, i) => (
        <Section key={t.id} id={t.id} tone={i % 2 ? 'surface' : 'default'} className="scroll-mt-4" innerClassName="grid items-center gap-10 lg:grid-cols-2">
          <div className={cx('flex flex-col gap-4', i % 2 && 'lg:order-2')}>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-soft text-link"><Icon name={t.icon} size={26} /></span>
            <h2 className="font-head text-[clamp(26px,3.4vw,38px)] font-bold leading-tight">{t.title}</h2>
            <p className="font-deva text-lg font-semibold text-link">{t.native}</p>
            <p className="text-[17px] leading-relaxed text-muted">{t.text}</p>
            <ul className="flex flex-col gap-2">
              {t.points.map((p) => (
                <li key={p} className="flex items-start gap-3"><Icon name="check" size={20} className="mt-0.5 shrink-0 text-primary" />{p}</li>
              ))}
            </ul>
          </div>
          <div className={cx('aspect-[4/3] overflow-hidden rounded-3xl border border-line', i % 2 && 'lg:order-1')}>
            <PictureSlot label={t.title} />
          </div>
        </Section>
      ))}
    </>
  )
}
