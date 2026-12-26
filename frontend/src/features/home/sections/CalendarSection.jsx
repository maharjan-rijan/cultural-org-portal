import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import CalendarWidget from '@/features/calendar/CalendarWidget'

/** Home page: the calendar with English, Bikram Sambat and Nepal Sambat dates, tithi and events. */
export default function CalendarSection() {
  return (
    <Section innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="पात्रो · Calendar" title="Dates, tithi and events" />
      <CalendarWidget />
    </Section>
  )
}
