import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import NepaliDate from 'nepali-date-converter'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import Button from '@/components/ui/Button'
import { useEvents } from '@/features/events/useEvents'
import { cx } from '@/utils/cx'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Calendar' }]
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const NP_DIGITS = '०१२३४५६७८९'
const np = (n) => String(n).replace(/\d/g, (d) => NP_DIGITS[d])
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }

/** Bikram Sambat day of an AD date; '' if the converter has no data for it. */
function bsDay(d) { try { return new NepaliDate(d).getDate() } catch { return '' } }
/** "Poush 2083" (Nepali month names), for the month shown. */
function bsMonthLabel(first, last) {
  try {
    const a = new NepaliDate(first), b = new NepaliDate(last)
    const f = (x) => `${x.format('MMMM', 'np')} ${np(x.getYear())}`
    return a.getMonth() === b.getMonth() ? f(a) : `${f(a)} - ${f(b)}`
  } catch { return '' }
}

/** Month calendar with the events. Each day also shows its Bikram Sambat date. Click a day to see what is on it. */
export default function CalendarPage() {
  const { events } = useEvents()
  const today = useMemo(() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()) }, [])
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [picked, setPicked] = useState(iso(today))

  const year = month.getFullYear(), m = month.getMonth()
  const daysInMonth = new Date(year, m + 1, 0).getDate()
  const lead = month.getDay()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, m, i + 1))]

  // Which events fall on which day (multi-day events fill every day).
  const byDay = useMemo(() => {
    const map = {}
    events.forEach((e) => {
      const from = parse(e.start), to = parse(e.end ?? e.start)
      for (let d = new Date(from); d <= to && d - from < 120 * 864e5; d.setDate(d.getDate() + 1)) (map[iso(d)] ??= []).push(e)
    })
    return map
  }, [events])

  const go = (n) => setMonth(new Date(year, m + n, 1))
  const dayEvents = byDay[picked] ?? []
  const monthEvents = events.filter((e) => e.start.slice(0, 7) <= iso(month).slice(0, 7) && (e.end ?? e.start).slice(0, 7) >= iso(month).slice(0, 7))

  return (
    <>
      <SeoHead title="Calendar" description="Events and programs of the organization in a monthly calendar, with Bikram Sambat dates." />
      <PageHeader title="Calendar" native="पात्रो" subtitle="Events and programs, with Bikram Sambat dates." crumbs={crumbs} />
      <Section innerClassName="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-head text-2xl font-bold" aria-live="polite">{MONTHS[m]} {year}</h2>
              <p translate="no" className="text-sm text-muted">{bsMonthLabel(cells.find(Boolean), cells[cells.length - 1])}</p>
            </div>
            <div className="flex gap-2">
              <Button size="md" variant="outline" onClick={() => go(-1)} aria-label="Previous month">‹</Button>
              <Button size="md" variant="outline" onClick={() => { setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setPicked(iso(today)) }}>Today</Button>
              <Button size="md" variant="outline" onClick={() => go(1)} aria-label="Next month">›</Button>
            </div>
          </div>

          <div role="grid" aria-label={`${MONTHS[m]} ${year}`} className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div role="row" className="grid grid-cols-7 border-b border-line bg-soft text-center text-xs font-bold uppercase tracking-wider">
              {DAYS.map((d) => <div key={d} role="columnheader" className="py-2">{d}</div>)}
            </div>
            <div className="grid grid-cols-7">
              {cells.map((d, i) => {
                if (!d) return <div key={`b${i}`} role="gridcell" className="min-h-16 border-b border-r border-line bg-soft/40 sm:min-h-24" />
                const key = iso(d), list = byDay[key] ?? []
                const isToday = key === iso(today), isPicked = key === picked
                return (
                  <button key={key} type="button" role="gridcell" aria-selected={isPicked} onClick={() => setPicked(key)}
                    aria-label={`${d.getDate()} ${MONTHS[m]}${list.length ? `, ${list.length} event${list.length > 1 ? 's' : ''}` : ''}`}
                    className={cx('flex min-h-16 flex-col items-start gap-1 border-b border-r border-line p-1.5 text-left sm:min-h-24 sm:p-2', isPicked ? 'bg-primary/10 ring-2 ring-inset ring-primary' : 'hover:bg-soft', i % 7 === 6 && 'border-r-0')}>
                    <span className="flex w-full items-start justify-between">
                      <span className={cx('inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-sm font-bold', isToday && 'bg-primary text-on-primary', d.getDay() === 6 && !isToday && 'text-link')}>{d.getDate()}</span>
                      <span translate="no" className="text-[11px] text-muted">{np(bsDay(d))}</span>
                    </span>
                    {list.slice(0, 2).map((e) => <span key={e.slug} className="hidden w-full truncate rounded bg-primary/15 px-1 text-[11px] font-semibold sm:block">{e.title}</span>)}
                    {list.length > 0 && <span className="mt-auto flex gap-0.5 sm:hidden" aria-hidden="true">{list.slice(0, 3).map((e) => <span key={e.slug} className="h-1.5 w-1.5 rounded-full bg-primary" />)}</span>}
                    {list.length > 2 && <span className="hidden text-[11px] text-muted sm:block">+{list.length - 2} more</span>}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-6" aria-label="Events">
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
            <h3 className="font-head text-lg font-bold">{parse(picked).getDate()} {MONTHS[parse(picked).getMonth()]} {parse(picked).getFullYear()} <span translate="no" className="text-sm font-normal text-muted">· {np(bsDay(parse(picked)))} {(() => { try { return new NepaliDate(parse(picked)).format('MMMM', 'np') } catch { return '' } })()}</span></h3>
            {dayEvents.length === 0 ? <p className="text-muted">No events on this day.</p> : (
              <ul className="flex flex-col gap-3">
                {dayEvents.map((e) => (
                  <li key={e.slug}>
                    <Link to={`/events/${e.slug}`} className="block rounded-xl border border-line p-3 hover:bg-soft">
                      <span className="block font-bold">{e.title}</span>
                      <span className="block text-sm text-muted">{e.meta || e.dateLabel}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="font-head text-lg font-bold">This month</h3>
            {monthEvents.length === 0 ? <p className="text-muted">No events this month.</p> : (
              <ul className="flex flex-col gap-2">
                {monthEvents.map((e) => (
                  <li key={e.slug}><button type="button" onClick={() => setPicked(e.start.slice(0, 7) === iso(month).slice(0, 7) ? e.start : iso(month))} className="w-full rounded-xl px-3 py-2 text-left hover:bg-soft"><span className="font-semibold">{e.title}</span> <span className="text-sm text-muted">· {e.dateLabel}</span></button></li>
                ))}
              </ul>
            )}
            <Link to="/events" className="font-bold text-link underline">All events</Link>
          </div>
        </aside>
      </Section>
    </>
  )
}