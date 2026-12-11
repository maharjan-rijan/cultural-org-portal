import { useState } from 'react'
import { cx } from '@/utils/cx'

/** Round profile photo. Shows the first letter of the name when there is no photo (or the photo fails to load). */
export default function Avatar({ src, name = '', size = 36, className }) {
  const [failedSrc, setFailedSrc] = useState(null) // remember which photo failed, so a new photo is tried again
  const initial = (name.trim()[0] ?? '?').toUpperCase()
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) }

  if (src && failedSrc !== src) {
    return <img src={src} alt="" onError={() => setFailedSrc(src)} style={style} className={cx('shrink-0 rounded-full object-cover', className)} />
  }
  return (
    <span aria-hidden="true" style={style}
      className={cx('inline-flex shrink-0 items-center justify-center rounded-full bg-primary font-bold text-on-primary', className)}>
      {initial}
    </span>
  )
}
