import { useEffect, useRef, useState } from 'react'
import { cx } from '@/utils/cx'

const SHEET_PX = 794 // an A4 page (210 mm) at 96 dpi

/**
 * Shows the A4 application sheet exactly as it prints. On a narrow screen it is scaled down to fit the width
 * (transform, so it works in every browser), with a button to view it at actual size and scroll sideways.
 */
export default function SheetPreview({ children }) {
  const box = useRef(null)
  const inner = useRef(null)
  const [width, setWidth] = useState(SHEET_PX)
  const [height, setHeight] = useState(0)
  const [actual, setActual] = useState(false)

  useEffect(() => {
    const el = box.current
    const sheet = inner.current
    if (!el || !sheet) return undefined
    const measure = () => { setWidth(el.clientWidth || SHEET_PX); setHeight(sheet.offsetHeight) }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    ro.observe(sheet)
    return () => ro.disconnect()
  }, [])

  const narrow = width < SHEET_PX
  const scale = actual || !narrow ? 1 : width / SHEET_PX

  return (
    <div className="w-full rounded-xl border border-line bg-soft p-2 sm:p-4">
      {narrow && (
        <div className="mb-2 flex items-center justify-between gap-3 text-sm">
          <span className="text-muted">{actual ? 'Actual size: scroll sideways' : 'Fitted to your screen'}</span>
          <button type="button" onClick={() => setActual((v) => !v)} className="min-h-11 rounded-full border border-line bg-surface px-4 font-semibold">
            {actual ? 'Fit to screen' : 'Actual size'}
          </button>
        </div>
      )}
      <div ref={box} className={cx('w-full', actual && narrow ? 'overflow-x-auto' : 'overflow-hidden')} style={{ height: height ? height * scale : undefined }}>
        <div ref={inner} className="shadow-lg" style={{ width: SHEET_PX, transform: `scale(${scale})`, transformOrigin: 'top left' }}>{children}</div>
      </div>
    </div>
  )
}
