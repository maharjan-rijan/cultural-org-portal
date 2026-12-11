import { useEffect, useRef, useState } from 'react'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import Button from '@/components/ui/Button'

const VIEW = 300 // square work area (px)
const CROP = 248 // circle the photo is cut to (px)
const OUT = 512  // saved size (px)
const MIN_ZOOM = 1
const MAX_ZOOM = 3

/**
 * Pop-up to move and zoom a photo inside a circle, then Save or Cancel.
 *   file     the chosen image File (the dialog is open while this is set)
 *   onSave   (croppedFile) => void   (a 512 x 512 JPEG)
 *   onCancel () => void
 * No library: drag with mouse/touch, zoom with the slider, or use arrow keys and + / - on the picture.
 */
export default function ImageCropperDialog({ file, saving = false, error = '', onSave, onCancel }) {
  const [img, setImg] = useState(null) // { el, w, h }
  const [zoom, setZoom] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 }) // offset of the picture centre from the work-area centre
  const drag = useRef(null)

  useEffect(() => {
    if (!file) return undefined
    const url = URL.createObjectURL(file)
    const el = new Image()
    el.onload = () => { setImg({ el, w: el.naturalWidth, h: el.naturalHeight }); setZoom(1); setPos({ x: 0, y: 0 }) }
    el.src = url
    return () => { URL.revokeObjectURL(url); setImg(null) }
  }, [file])

  const baseScale = img ? Math.max(CROP / img.w, CROP / img.h) : 1 // picture just covers the circle at zoom 1
  const scale = baseScale * zoom

  /** Keep the picture covering the circle (no empty gaps). */
  const clamp = (p, s = scale) => {
    if (!img) return p
    const mx = Math.max(0, (img.w * s - CROP) / 2)
    const my = Math.max(0, (img.h * s - CROP) / 2)
    return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) }
  }

  const changeZoom = (value) => {
    const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(value)))
    setZoom(z)
    setPos((p) => clamp(p, baseScale * z))
  }

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { sx: e.clientX, sy: e.clientY, px: pos.x, py: pos.y }
  }
  const onPointerMove = (e) => {
    if (!drag.current) return
    setPos(clamp({ x: drag.current.px + e.clientX - drag.current.sx, y: drag.current.py + e.clientY - drag.current.sy }))
  }
  const onPointerUp = () => { drag.current = null }

  const onKeyDown = (e) => {
    const step = 12
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (moves[e.key]) {
      e.preventDefault()
      const [dx, dy] = moves[e.key]
      setPos((p) => clamp({ x: p.x + dx, y: p.y + dy }))
    } else if (e.key === '+' || e.key === '=') changeZoom(zoom + 0.1)
    else if (e.key === '-') changeZoom(zoom - 0.1)
  }

  const save = () => {
    if (!img) return
    const canvas = document.createElement('canvas')
    canvas.width = OUT
    canvas.height = OUT
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff' // transparent PNGs get a white background in the JPEG
    ctx.fillRect(0, 0, OUT, OUT)
    const size = CROP / scale // the circle's side, in the original picture's pixels
    const sx = img.w / 2 + (-CROP / 2 - pos.x) / scale
    const sy = img.h / 2 + (-CROP / 2 - pos.y) / scale
    ctx.drawImage(img.el, sx, sy, size, size, 0, 0, OUT, OUT)
    canvas.toBlob((blob) => blob && onSave(new File([blob], 'avatar.jpg', { type: 'image/jpeg' })), 'image/jpeg', 0.9)
  }

  const w = img ? img.w * scale : 0
  const h = img ? img.h * scale : 0

  return (
    <Dialog open={!!file} onClose={saving ? () => {} : onCancel} className="relative z-[60]">
      <DialogBackdrop className="fixed inset-0 bg-black/60" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
        <DialogPanel className="flex w-full max-w-[380px] flex-col items-center gap-4 rounded-3xl border border-line bg-surface p-6 shadow-2xl">
          <DialogTitle className="font-head text-xl font-bold">Adjust your photo</DialogTitle>
          <p className="text-center text-sm text-muted">Drag the photo to move it. Use the slider to zoom.</p>

          <div
            role="group" aria-label="Photo editor. Use arrow keys to move the photo and plus or minus to zoom." tabIndex={0}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onKeyDown={onKeyDown}
            style={{ width: VIEW, height: VIEW }}
            className="relative cursor-grab touch-none select-none overflow-hidden rounded-2xl bg-black active:cursor-grabbing"
          >
            {img && (
              <img src={img.el.src} alt="" draggable={false}
                style={{ width: w, height: h, left: VIEW / 2 - w / 2 + pos.x, top: VIEW / 2 - h / 2 + pos.y }}
                className="pointer-events-none absolute max-w-none" />
            )}
            {/* circle that shows what will be saved */}
            <div aria-hidden="true" style={{ width: CROP, height: CROP, boxShadow: '0 0 0 400px rgba(0,0,0,.6)' }}
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white" />
          </div>

          <label className="flex w-full items-center gap-3 text-sm font-semibold">
            <span>Zoom</span>
            <input type="range" min={MIN_ZOOM} max={MAX_ZOOM} step="0.01" value={zoom} onChange={(e) => changeZoom(e.target.value)}
              className="h-11 flex-1 accent-[var(--primary)]" />
          </label>

          <p role="alert" className="min-h-5 text-center text-[13px] font-semibold text-link">{error}</p>

          <div className="flex w-full justify-end gap-2">
            <Button variant="outline" size="md" disabled={saving} onClick={onCancel}>Cancel</Button>
            <Button size="md" disabled={saving || !img} onClick={save}>{saving ? 'Saving...' : 'Save photo'}</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
