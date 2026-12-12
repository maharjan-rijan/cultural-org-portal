import { useState } from 'react'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import TextField from '@/components/form/TextField'
import TextAreaField from '@/components/form/TextAreaField'
import Button from '@/components/ui/Button'

// "2026-12-20T11:00" in the officer's own time zone, as the datetime-local input wants it.
const localInput = (d) => {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

/** Set (or change) the interview. The applicant gets an email. Mount with key={row.id} so it starts fresh for each row. */
export default function InterviewDialog({ open, application, busy, error, onSave, onClose }) {
  const [when, setWhen] = useState(() => (application?.interview_at ? localInput(new Date(application.interview_at)) : ''))
  const [venue, setVenue] = useState(application?.interview_venue ?? '')
  const [note, setNote] = useState(application?.interview_note ?? '')
  const ready = when && new Date(when) > new Date() && venue.trim().length >= 3

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
        <DialogPanel className="flex w-full max-w-[480px] flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-xl">
          <DialogTitle className="font-head text-xl font-bold">{application?.status === 'interview' ? 'Change interview' : 'Schedule interview'}</DialogTitle>
          <p className="text-muted">{application?.name} will get the date, time and place by email.</p>
          <TextField label="Date and time" type="datetime-local" min={localInput(new Date())} value={when} onChange={(e) => setWhen(e.target.value)} />
          <TextField label="Place or meeting link" value={venue} onChange={(e) => setVenue(e.target.value)} />
          <TextAreaField label="Note for the applicant (optional)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          {error && <p role="alert" className="text-sm font-semibold text-link">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
            <Button size="md" disabled={!ready || busy}
              onClick={() => onSave({ interview_at: new Date(when).toISOString(), venue: venue.trim(), note: note.trim() || undefined })}>
              {busy ? 'Saving...' : 'Save and notify'}
            </Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
