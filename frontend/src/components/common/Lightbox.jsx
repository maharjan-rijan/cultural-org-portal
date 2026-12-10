import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import Icon from '@/components/ui/Icon'
import PictureSlot from '@/components/common/PictureSlot'

/** photos: [{ id, src, alt }]. Arrow keys / buttons to move, Esc or X to close. */
export default function Lightbox({ open, onClose, title, photos, index, onIndexChange }) {
  const count = photos.length
  const go = (d) => onIndexChange((index + d + count) % count)
  const photo = photos[index]

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/80" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-3 sm:p-6">
        <DialogPanel
          className="flex w-full max-w-4xl flex-col gap-3 text-white"
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') go(-1)
            if (e.key === 'ArrowRight') go(1)
          }}
        >
          <div className="flex items-center justify-between">
            <DialogTitle className="font-head text-lg font-bold">{title}</DialogTitle>
            <button type="button" onClick={onClose} aria-label="Close" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
              <Icon name="close" />
            </button>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-black">
            {photo && <PictureSlot src={photo.src} alt={photo.alt} label={`Photo ${index + 1}`} className="object-contain" />}
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo"
              className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/50">
              <Icon name="chevronLeft" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo"
              className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/50">
              <Icon name="chevronRight" />
            </button>
          </div>
          <p className="text-center text-sm text-white/80" aria-live="polite">{index + 1} / {count}</p>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
