import { useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '@/components/common/Container'
import Icon from '@/components/ui/Icon'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { cx } from '@/utils/cx'

/**
 * Scrolling headline bar. items: [{ id, title, to }]
 * Pauses on hover / keyboard focus and with the pause button; static (scrollable) for reduced-motion users.
 */
export default function NewsTicker({ items, label = 'Latest' }) {
  const reduce = usePrefersReducedMotion()
  const [hover, setHover] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  if (!items.length) return null

  const renderList = (hidden) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-10 pr-10">
      {items.map((i) => (
        <li key={i.id} className="whitespace-nowrap">
          <Link to={i.to} tabIndex={hidden ? -1 : undefined} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold hover:text-link">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
            {i.title}
          </Link>
        </li>
      ))}
    </ul>
  )

  return (
    <div role="region" aria-label="Latest news headlines" className="border-b border-line bg-soft">
      <Container className="flex items-center gap-3">
        <span className="shrink-0 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wide text-on-primary">{label}</span>

        <div
          className={cx('relative min-w-0 flex-1', reduce ? 'overflow-x-auto' : 'overflow-hidden')}
          onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)} onBlur={() => setHover(false)}
        >
          <div
            className={cx('flex w-max', !reduce && 'ticker-run')}
            style={{ animationDuration: `${Math.max(20, items.length * 9)}s`, animationPlayState: hover || userPaused ? 'paused' : 'running' }}
          >
            {renderList(false)}
            {!reduce && renderList(true)}
          </div>
        </div>

        {!reduce && (
          <button type="button" aria-pressed={userPaused} aria-label={userPaused ? 'Play headlines' : 'Pause headlines'}
            onClick={() => setUserPaused((p) => !p)}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface">
            <Icon name={userPaused ? 'play' : 'close'} size={16} />
          </button>
        )}
      </Container>
    </div>
  )
}
