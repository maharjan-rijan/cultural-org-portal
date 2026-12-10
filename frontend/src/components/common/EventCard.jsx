import { cx } from '@/utils/cx'
import Card from '@/components/ui/Card'

export default function EventCard({ event, highlight = false }) {
  return (
    <Card to={`/events/${event.slug}`} className="flex flex-wrap items-center gap-x-5 gap-y-4 px-5 py-[18px]">
      <span
        className={cx(
          'w-[72px] shrink-0 rounded-[14px] py-2.5 text-center',
          highlight ? 'bg-primary text-on-primary' : 'bg-soft text-link',
        )}
      >
        <span className="block font-head text-[30px] font-bold leading-none">{event.day}</span>
        <span className="block text-xs font-semibold uppercase tracking-wider">{event.month}</span>
      </span>
      <span className="flex min-w-[220px] flex-1 flex-col gap-1">
        <span className="font-head text-[19px] font-bold leading-snug">{event.title}</span>
        <span className="text-sm text-muted">{event.meta}</span>
      </span>
      <span className="inline-flex min-h-11 items-center font-bold text-link">Details</span>
    </Card>
  )
}
