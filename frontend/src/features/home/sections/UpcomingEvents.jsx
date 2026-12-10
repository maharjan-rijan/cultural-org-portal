import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import EventCard from '../../../components/common/EventCard'
import DocumentList from '../../../components/common/DocumentList'

export default function UpcomingEvents({ events, documents }) {
  return (
    <Section innerClassName="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <div className="flex min-w-0 flex-col gap-5">
        <SectionHeading eyebrow="कार्यक्रम · Upcoming events" title="Gather with us" />
        {events.map((e, i) => <EventCard key={e.slug} event={e} highlight={i === 0} />)}
      </div>
      <DocumentList title="Notice board and downloads" items={documents} allTo="/downloads" />
    </Section>
  )
}
