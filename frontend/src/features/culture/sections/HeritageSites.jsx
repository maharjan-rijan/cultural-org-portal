import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import PictureSlot from '@/components/common/PictureSlot'
import Icon from '@/components/ui/Icon'
import { sites } from '@/features/culture/cultureData'

export default function HeritageSites() {
  return (
    <Section id="heritage" className="scroll-mt-4" innerClassName="flex flex-col gap-10">
      <SectionHeading eyebrow="सम्पदा · Heritage" title="Places that tell our story" />
      <ul className="grid gap-6 md:grid-cols-3">
        {sites.map((s) => (
          <li key={s.id} className="overflow-hidden rounded-[20px] border border-line bg-surface">
            <div className="aspect-[4/3]"><PictureSlot src={s.image} alt={s.name} label="Heritage photo" /></div>
            <div className="flex flex-col gap-1 p-5">
              <h3 className="font-head text-xl font-bold">{s.name}</h3>
              <p className="inline-flex items-center gap-1.5 text-sm text-muted"><Icon name="pin" size={16} />{s.place}</p>
              <p className="mt-1 text-muted">{s.note}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}
