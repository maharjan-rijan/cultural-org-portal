import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import Button from '@/components/ui/Button'

export default function ConfirmDialog({ open, title, text, confirmLabel = 'Confirm', onConfirm, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <div className="fixed inset-0 grid place-items-center p-4">
        <DialogPanel className="flex w-full max-w-[420px] flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-xl">
          <DialogTitle className="font-head text-xl font-bold">{title}</DialogTitle>
          <p className="text-muted">{text}</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
            <Button size="md" onClick={onConfirm}>{confirmLabel}</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
