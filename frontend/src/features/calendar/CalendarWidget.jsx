import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import NepaliDate from 'nepali-date-converter'
import Button from '@/components/ui/Button'
import { useEvents } from '@/features/events/useEvents'
import { panchang } from '@/utils/panchang'
import { cx } from '@/utils/cx'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const BS_MONTHS = ['बैशाख', 'जेठ', 'असार', 'श्रावण', 'भदौ', 'असोज', 'कार्तिक', 'मंसिर', 'पौष', 'माघ', 'फागुन', 'चैत']
const np = (n) => String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[d])
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }

/** Bikram Sambat parts of an AD date, or null when the converter has no data for it. */
function bs(date) {
  try { const n = new NepaliDate(date); return { y: n.getYear(), m: n.getMonth(), d: n.getDate() } } catch { return null }
}
const bsMonthRange = (first, last) => {
  const a = bs(first), b = bs(last)
  if (!a || !b) return ''
  return a.m === b.m ? `${BS_MONTHS[a.m]} ${np(a.y)}` : `${BS_MONTHS[a.m]} ${np(a.y)} - ${BS_MONTHS[b.m]} ${np(b.y)}`
}

/**
 * Month calendar. Every day shows the English date, the Bikram Sambat date and the tithi; the chosen day also shows
 * its Nepal Sambat date. Events from the Events page appear on the days they fall on.
 * compact = one column (for the dashboard).
 */
export default function CalendarWidget({ compact = false }) {
  const { events } = useEvents()
  const today = useMemo(() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()) }, [])
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [picked, setPicked] = useState(iso(today))

  const year = month.getFullYear(), m = month.getMonth()
  const total = new Date(year, m + 1, 0).getDate()
  const cells = [...Array(month.getDay()).fill(null), ...Array.from({ length: total }, (_, i) => new Date(year, m, i + 1))]
  const days = cells.filter(Boolean)

  // Tithi of every day in the month, worked out once per month shown.
  const facts = useMemo(() => Object.fromEntries(days.map((d) => [iso(d), panchang(d.getFullYear(), d.getMonth(), d.getDate())])), [year, m]) // eslint-disable-line react-hooks/exhaustive-deps

  const byDay = useMemo(() => {
    const map = {}
    events.forEach((e) => {
      const from = parse(e.start), to = parse(e.end ?? e.start)
      for (let d = new Date(from); d <= to && d - from < 120 * 864e5; d.setDate(d.getDate() + 1)) (map[iso(d)] ??= []).push(e)
    })
    return map
  }, [events])

  const go = (n) => setMonth(new Date(year, m + n, 1))
  const pd = parse(picked)
  const pb = bs(pd)
  const pf = facts[picked] ?? panchang(pd.getFullYear(), pd.getMonth(), pd.getDate())
  const dayEvents = byDay[picked] ?? []

  return (
    <div className={cx('grid gap-6', !compact && 'lg:grid-cols-[1fr_340px]')}>
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-head text-2xl font-bold" aria-live="polite">{MONTHS[m]} {year}</h3>
            <p translate="no" className="text-sm text-muted">{bsMonthRange(days[0], days[days.length - 1])} · बि.सं.</p>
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
              const key = iso(d), list = byDay[key] ?? [], f = facts[key], b = bs(d)
              const isToday = key === iso(today), isPicked = key === picked
              return (
                <button key={key} type="button" role="gridcell" aria-selected={isPicked} onClick={() => setPicked(key)}
                  aria-label={`${d.getDate()} ${MONTHS[m]}${b ? `, ${np(b.d)} ${BS_MONTHS[b.m]}` : ''}, ${f.paksha === 'shukla' ? 'shukla' : 'krishna'} ${f.tithiName}${list.length ? `, ${list.length} event${list.length > 1 ? 's' : ''}` : ''}`}
                  className={cx('flex min-h-16 flex-col items-start gap-0.5 border-b border-r border-line p-1 text-left sm:min-h-24 sm:p-1.5', isPicked ? 'bg-primary/10 ring-2 ring-inset ring-primary' : 'hover:bg-soft', i % 7 === 6 && 'border-r-0')}>
                  <span className="flex w-full items-start justify-between">
                    <span className={cx('inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-sm font-bold', isToday && 'bg-primary text-on-primary', d.getDay() === 6 && !isToday && 'text-link')}>{d.getDate()}</span>
                    <span translate="no" className="text-xs font-semibold text-muted">{b ? np(b.d) : ''}</span>
                  </span>
                  <span translate="no" className={cx('w-full truncate text-[10px] leading-tight sm:text-[11px]', f.purnima || f.amavasya ? 'font-bold text-link' : 'text-muted')}>
                    {f.purnima ? '○ ' : f.amavasya ? '● ' : ''}{f.tithiName}
                  </span>
                  {list.length > 0 && (
                    <span className="mt-auto flex w-full items-center gap-1">
                      <span className="flex gap-0.5" aria-hidden="true">{list.slice(0, 3).map((e) => <span key={e.slug} className="h-1.5 w-1.5 rounded-full bg-primary" />)}</span>
                      <span className="hidden truncate text-[11px] font-semibold sm:block">{list[0].title}</span>
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
        <p className="text-xs text-muted">○ Purnima (full moon) · ● Aunsi (new moon). Tithi is calculated for sunrise in Kathmandu and can differ by a day from the printed patro.</p>
      </div>

      <aside className="flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-surface p-5" aria-label="Selected day" aria-live="polite">
        <dl className="flex flex-col gap-3">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-muted">English date</dt>
            <dd className="font-head text-xl font-bold">{WEEKDAYS[pd.getDay()]}, {pd.getDate()} {MONTHS[pd.getMonth()]} {pd.getFullYear()}</dd>
          </div>
          <div translate="no">
            <dt className="text-xs font-bold uppercase tracking-wider text-muted">विक्रम सम्वत् · Bikram Sambat</dt>
            <dd className="text-lg font-semibold">{pb ? `${np(pb.d)} ${BS_MONTHS[pb.m]} ${np(pb.y)}` : '-'}</dd>
          </div>
          <div translate="no">
            <dt className="text-xs font-bold uppercase tracking-wider text-muted">नेपाल सम्बत् · Nepal Sambat</dt>
            <dd className="text-lg font-semibold">{np(pf.nsYear)} · {pf.nsMonthNp}</dd>
            <dd className="text-sm text-muted">{pf.nsMonth} · NS {pf.nsYear}</dd>
          </div>
          <div translate="no">
            <dt className="text-xs font-bold uppercase tracking-wider text-muted">तिथि · Tithi</dt>
            <dd className="text-lg font-semibold">{pf.paksha === 'shukla' ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष'} · {pf.tithiName}</dd>
            <dd className="text-sm text-muted">{pf.paksha === 'shukla' ? 'Thwa (waxing)' : 'Gā (waning)'} · tithi {pf.tithiInPaksha} of 15</dd>
          </div>
        </dl>

        <div className="border-t border-line pt-4">
          <h4 className="mb-2 font-head text-lg font-bold">Events</h4>
          {dayEvents.length === 0 ? <p className="text-muted">No events on this day.</p> : (
            <ul className="flex flex-col gap-2">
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
          <Link to="/events" className="mt-3 inline-block font-bold text-link underline">All events</Link>
        </div>
      </aside>
    </div>
  )
}
