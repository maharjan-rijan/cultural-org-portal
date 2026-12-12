import { cx } from '@/utils/cx'

/** Step indicator. labels: string[]; completed steps are clickable. */
export default function Stepper({ labels, current, onSelect }) {
  return (
    <nav aria-label="Form progress">
      <ol className="flex gap-2 overflow-x-auto pb-2">
        {labels.map((label, i) => {
          const done = i < current
          return (
            <li key={label} className="min-w-fit flex-1">
              <button type="button" disabled={!done} onClick={() => onSelect(i)} aria-current={i === current ? 'step' : undefined}
                className={cx('flex min-h-11 w-full items-center gap-2 rounded-full border px-3 text-left text-sm font-semibold',
                  i === current ? 'border-primary bg-primary text-on-primary' : done ? 'border-line bg-soft' : 'border-line bg-surface text-muted')}>
                <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs">{done ? '✓' : i + 1}</span>
                <span className={cx(i !== current && 'hidden sm:inline', 'whitespace-nowrap')}>{label}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
