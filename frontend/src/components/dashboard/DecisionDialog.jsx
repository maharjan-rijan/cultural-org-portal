import { useState } from 'react'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import TextAreaField from '@/components/form/TextAreaField'
import Button from '@/components/ui/Button'

/**
 * Confirm a decision. requireReason = true for rejections (the applicant is told the reason).
 * Mount it with a key so the reason resets for each row:  <DecisionDialog key={row?.id} ... />
 */
export default function DecisionDialog({ open, title, text, confirmLabel, requireReason = false, busy, error, onConfirm, onClose }) {
  const [reason, setReason] = useState('')
  const missing = requireReason && reason.trim().length < 3

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <div className="fixed inset-0 grid place-items-center p-4">
        <DialogPanel className="flex w-full max-w-[460px] flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-xl">
          <DialogTitle className="font-head text-xl font-bold">{title}</DialogTitle>
          <p className="text-muted">{text}</p>
          {requireReason && (
            <TextAreaField label="Reason (shown to the applicant)" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
          )}
          {error && <p role="alert" className="text-sm font-semibold text-link">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
            <Button size="md" disabled={busy || missing} onClick={() => onConfirm(reason.trim())}>{busy ? 'Saving...' : confirmLabel}</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
