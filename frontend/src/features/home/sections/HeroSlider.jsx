import { useCallback, useEffect, useState } from 'react'
import PictureSlot from '@/components/common/PictureSlot'
import Icon from '@/components/ui/Icon'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { cx } from '@/utils/cx'

const ctrl = 'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-surface/90 text-ink shadow backdrop-blur hover:bg-surface'

/** Auto-playing fade slider: pauses on hover/focus, has prev/next, dots and a play/pause button. */
export default function HeroSlider({ slides, interval = 5000 }) {
  const reduce = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [hover, setHover] = useState(false)
  const [playing, setPlaying] = useState(true)
  const count = slides.length
  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count])
  const running = playing && !hover && !reduce && count > 1

  useEffect(() => {
    if (!running) return undefined
    const id = setTimeout(() => go(index + 1), interval)
    return () => clearTimeout(id)
  }, [running, index, interval, go])

  return (
    <div
      role="group" aria-roledescription="carousel" aria-label="Photos from our community"
      className="relative aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-[28px] border border-line shadow-2xl"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)} onBlur={() => setHover(false)}
    >
      <div aria-live={running ? 'off' : 'polite'}>
        {slides.map((s, i) => (
          <figure key={s.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`} aria-hidden={i !== index}
            className={cx('absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none', i === index ? 'opacity-100' : 'pointer-events-none opacity-0')}>
            <PictureSlot src={s.src} alt={s.alt} label={s.caption} className="text-base" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-5 pb-16 pt-12 font-head text-lg font-bold text-white">
              {s.caption}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)} className={ctrl}><Icon name="chevronLeft" size={20} strokeWidth={2} /></button>
          <button type="button" aria-label="Next slide" onClick={() => go(index + 1)} className={ctrl}><Icon name="chevronRight" size={20} strokeWidth={2} /></button>
          {!reduce && count > 1 && (
            <button type="button" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} aria-pressed={!playing} onClick={() => setPlaying((p) => !p)} className={ctrl}>
              <Icon name={playing ? 'close' : 'play'} size={16} />
            </button>
          )}
        </div>
        <div className="flex items-center rounded-full bg-surface/90 px-1 backdrop-blur">
          {slides.map((s, i) => (
            <button key={s.id} type="button" aria-label={`Go to slide ${i + 1}`} aria-current={i === index} onClick={() => go(i)}
              className="inline-flex min-h-11 min-w-6 items-center justify-center">
              <span className={cx('h-2.5 rounded-full transition-all', i === index ? 'w-6 bg-primary' : 'w-2.5 bg-line')} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
