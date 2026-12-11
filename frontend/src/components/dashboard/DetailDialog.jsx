import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import Button from '@/components/ui/Button'

/** Read-only details in a pop-up. rows: [[label, value], ...]. Footer buttons go in children. */
export default function DetailDialog({ open, title, rows = [], onClose, children }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
        <DialogPanel className="flex w-full max-w-[520px] flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-xl">
          <DialogTitle className="font-head text-xl font-bold">{title}</DialogTitle>
          <dl className="grid gap-3 sm:grid-cols-2">
            {rows.filter(([, v]) => v !== null && v !== undefined && v !== '').map(([k, v]) => (
              <div key={k} className={k === 'Motivation' || k === 'Reason' || k === 'Address' ? 'sm:col-span-2' : ''}>
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="break-words font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap justify-end gap-2">
            {children}
            <Button variant="outline" size="md" onClick={onClose}>Close</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
