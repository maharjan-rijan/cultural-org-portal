import { cx } from '@/utils/cx'

/** Shows an image when `src` exists, otherwise a labelled placeholder. */
export default function PictureSlot({ src, alt = '', label = 'Photo', className }) {
  if (src) return <img src={src} alt={alt} loading="lazy" className={cx('h-full w-full object-cover', className)} />
  return (
    <div className={cx('flex h-full w-full items-center justify-center bg-soft text-sm text-muted', className)}>
      {label}
    </div>
  )
}
