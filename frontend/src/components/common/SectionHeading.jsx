import { Link } from 'react-router-dom'
import { cx } from '@/utils/cx'
import Icon from '@/components/ui/Icon'

/** Eyebrow + title (+ optional "view all" link). `onBand` flips colours for dark bands. */
export default function SectionHeading({ eyebrow, title, actionLabel, actionTo, onBand = false, as: Heading = 'h2', className }) {
  return (
    <div className={cx('flex flex-wrap items-end justify-between gap-3', className)}>
      <div>
        {eyebrow && (
          <span className={cx('text-[13px] font-bold uppercase tracking-[.12em]', onBand ? 'text-band-accent' : 'text-link')}>
            {eyebrow}
          </span>
        )}
        <Heading className="mt-1.5 font-head text-[clamp(28px,4vw,40px)] font-bold leading-[1.15]">{title}</Heading>
      </div>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="inline-flex min-h-11 items-center gap-2 font-bold text-link">
          {actionLabel}
          <Icon name="arrowRight" size={18} strokeWidth={2} />
        </Link>
      )}
    </div>
  )
}
