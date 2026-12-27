import { Link } from 'react-router-dom'
import Button from '@/components/ui/Button'

const when = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' }) : null)

/** Shown instead of the membership form while it is closed. */
export default function FormClosedNotice({ status }) {
  const opens = status.opens_at && new Date(status.opens_at) > new Date() ? when(status.opens_at) : null
  return (
    <div role="status" className="flex flex-col items-start gap-4 py-6">
      <h2 className="font-head text-2xl font-bold">The membership form is closed</h2>
      <p className="max-w-[560px] text-lg leading-relaxed text-muted">{status.message}</p>
      {opens && <p className="font-semibold">It opens on {opens}.</p>}
      <div className="flex flex-wrap gap-3">
        <Button to="/contact" variant="outline" size="md">Contact us</Button>
        <Link to="/" className="inline-flex min-h-11 items-center font-bold text-link">Back to home</Link>
      </div>
    </div>
  )
}
