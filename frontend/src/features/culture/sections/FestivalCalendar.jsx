import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import { months } from '@/features/culture/cultureData'

export default function FestivalCalendar() {
  return (
    <Section id="calendar" className="scroll-mt-4" innerClassName="flex flex-col gap-10">
      <SectionHeading eyebrow="पात्रो · Calendar" title="Festival calendar" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {months.map((m) => (
          <li key={m.month} className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-head text-lg font-bold">{m.month}</h3>
              <span className="font-deva text-muted">{m.native}</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{m.approx}</p>
            <p className="mt-3 text-[15px]">{m.festival}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
