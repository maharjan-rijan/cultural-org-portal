import { useMemo } from 'react'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import EventCard from '@/components/common/EventCard'
import SearchField from '@/components/form/SearchField'
import EmptyState from '@/components/ui/EmptyState'
import { useListParams } from '@/hooks/useListParams'
import { useEvents } from '@/features/events/useEvents'
import { cx } from '@/utils/cx'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Events' }]
const chip = (active) => cx('min-h-11 rounded-full border px-4 text-sm font-semibold', active ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface')

export default function EventsPage() {
  const { values, setParams } = useListParams(['q', 'category', 'when'])
  const when = values.when === 'past' ? 'past' : 'upcoming'

  const { events: everything, categories: eventCategories } = useEvents()
  const shown = useMemo(() => {
    const q = values.q.trim().toLowerCase()
    const rows = everything.filter((e) =>
      (when === 'past' ? e.past : !e.past)
      && (!values.category || e.category === values.category)
      && (!q || `${e.title} ${e.summary} ${e.venue}`.toLowerCase().includes(q)))
    return when === 'past' ? rows.reverse() : rows
  }, [everything, when, values.category, values.q])

  // Group by month, in the order the list already has.
  const groups = shown.reduce((acc, e) => {
    const g = acc.find((x) => x.label === e.monthLabel)
    if (g) g.items.push(e)
    else acc.push({ label: e.monthLabel, items: [e] })
    return acc
  }, [])

  return (
    <>
      <SeoHead title="Events" description="Festivals, meetings, workshops and conventions of our community." />
      <PageHeader title="Events" native="कार्यक्रम" subtitle="Festivals, meetings, workshops and conventions." crumbs={crumbs} />

      <Section innerClassName="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <SearchField value={values.q} onChange={(q) => setParams({ q })} label="Search events" placeholder="Search events" className="max-w-[520px]" />
          <div role="group" aria-label="Upcoming or past" className="flex flex-wrap gap-2">
            {[['upcoming', 'Upcoming'], ['past', 'Past']].map(([v, l]) => (
              <button key={v} type="button" aria-pressed={when === v} onClick={() => setParams({ when: v })} className={chip(when === v)}>{l}</button>
            ))}
          </div>
          <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
            {eventCategories.map((c) => {
              const active = (values.category || 'All') === c
              return <button key={c} type="button" aria-pressed={active} onClick={() => setParams({ category: c === 'All' ? '' : c })} className={chip(active)}>{c}</button>
            })}
          </div>
        </div>

        {groups.length ? groups.map((g) => (
          <div key={g.label} className="flex flex-col gap-4">
            <h2 className="font-head text-2xl font-bold">{g.label}</h2>
            <div className="flex flex-col gap-4">
              {g.items.map((e, i) => <EventCard key={e.slug} event={e} highlight={when === 'upcoming' && i === 0 && g === groups[0]} />)}
            </div>
          </div>
        )) : (
          <EmptyState title={when === 'past' ? 'No past events found' : 'No upcoming events found'} text="Try a different search or type." />
        )}
      </Section>
    </>
  )
}
