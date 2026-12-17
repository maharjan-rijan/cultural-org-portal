import { Link, useParams } from 'react-router-dom'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import EventCard from '@/components/common/EventCard'
import ShareButtons from '@/components/common/ShareButtons'
import EmptyState from '@/components/ui/EmptyState'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import RichText from '@/components/common/RichText'
import ImageGrid from '@/components/common/ImageGrid'
import PictureSlot from '@/components/common/PictureSlot'
import { useEvents } from '@/features/events/useEvents'

export default function EventDetailPage() {
  const { slug } = useParams()
  const { events: list, isPending } = useEvents()
  const event = list.find((e) => e.slug === slug)

  if (!event && isPending) return <Section><p role="status" className="text-muted">Loading...</p></Section>

  if (!event) {
    return (
      <Section>
        <EmptyState title="Event not found" text="It may have been moved or removed.">
          <Button to="/events" size="md" className="mt-3">All events</Button>
        </EmptyState>
      </Section>
    )
  }

  const more = list.filter((e) => e.slug !== slug && !e.past).slice(0, 3)
  const facts = [['When', event.dateLabel], ['Time', event.time], ['Where', event.venue], ['Organised by', event.organizer], ['Type', event.category]].filter(([, v]) => v)

  return (
    <>
      <SeoHead title={event.title} description={event.summary} />
      <PageHeader title={event.title} subtitle={event.summary} crumbs={[{ label: 'Home', to: '/' }, { label: 'Events', to: '/events' }, { label: event.title }]} />

      <Section innerClassName="flex flex-col gap-10">
        <div className="mx-auto grid w-full max-w-[960px] gap-8 lg:grid-cols-[1fr_320px]">
          <article className="flex min-w-0 flex-col gap-5">
            {event.past && <p className="self-start rounded-full bg-soft px-3 py-1 text-sm font-semibold text-muted">This event has finished</p>}
            {event.image && <div className="aspect-video overflow-hidden rounded-3xl"><PictureSlot src={event.image} alt={event.title} label="Event photo" /></div>}
            {event.bodyHtml
              ? <RichText html={event.bodyHtml} className="text-[17px] leading-[1.85] text-muted" />
              : event.paragraphs.map((p) => <p key={p} className="text-[17px] leading-[1.85] text-muted">{p}</p>)}
            <ImageGrid images={event.images} title={event.title} />
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <ShareButtons title={event.title} />
              <Link to="/events" className="inline-flex min-h-11 items-center gap-2 font-bold text-link">
                <Icon name="chevronLeft" size={18} strokeWidth={2} /> All events
              </Link>
            </div>
          </article>

          <aside aria-label="Event details" className="h-fit rounded-2xl border border-line bg-surface p-5">
            <dl className="flex flex-col gap-4">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        {more.length > 0 && (
          <div className="flex flex-col gap-5">
            <h2 className="font-head text-2xl font-bold">More events</h2>
            <div className="flex flex-col gap-4">{more.map((e) => <EventCard key={e.slug} event={e} />)}</div>
          </div>
        )}
      </Section>
    </>
  )
}
