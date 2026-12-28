import { useEffect, useRef, useState } from 'react'

const SHEET_PX = 794 // an A4 page (210 mm) at 96 dpi

/** Shows the A4 application sheet exactly as it prints, shrunk to fit narrow screens (nothing is cut off or scrolled). */
export default function SheetPreview({ children }) {
  const box = useRef(null)
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    const el = box.current
    if (!el) return undefined
    const fit = () => setZoom(Math.min(1, (el.clientWidth || SHEET_PX) / SHEET_PX))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={box} className="w-full overflow-hidden rounded-xl border border-line bg-soft p-2 sm:p-4">
      <div style={{ zoom }} className="shadow-lg">{children}</div>
    </div>
  )
}
