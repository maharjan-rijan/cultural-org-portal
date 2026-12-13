import { useRef } from 'react'
import Button from '@/components/ui/Button'
import ApplicationSheet from '@/features/forms/ApplicationSheet'
import { printSheet } from '@/features/forms/reviewUtils'

export default function ApplicationSuccess({ reference, email, type = 'general', sheet }) {
  const ref = useRef(null)
  const executive = type === 'executive'
  return (
    <div role="status" className="flex flex-col gap-4 rounded-2xl border border-line bg-soft p-7">
      <h2 className="font-head text-2xl font-bold">Application received</h2>
      {executive ? (
        <p className="leading-relaxed text-muted">
          Thank you! Your application was sent to the secretary of the central committee. The secretary will set an
          interview and tell you the date and time by email, then approve or reject your application. You can follow the status under
          <strong className="text-ink"> Executive application</strong> in your dashboard.
        </p>
      ) : (
        <p className="leading-relaxed text-muted">
          Thank you! Your application was sent to the membership officer of the branch you chose. We sent a confirmation to{' '}
          <strong className="text-ink">{email}</strong>. The officer will schedule an interview and tell you the date and time by email.
        </p>
      )}
      {reference && <p>Reference number: <strong className="font-head text-lg">{reference}</strong></p>}
      {sheet && (
        <div className="flex flex-col gap-3">
          <div className="overflow-x-auto rounded-xl border border-line bg-surface p-2 sm:p-4">
            <ApplicationSheet ref={ref} {...sheet} appNo={reference} sealLabel={executive ? 'Central Office Seal' : 'Branch Office Seal'} />
          </div>
          <div><Button size="md" variant="outline" onClick={() => printSheet(ref.current, sheet.form.title)}>Download PDF</Button></div>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        {executive ? (
          <Button to="/member/executive-application" size="md">View my application</Button>
        ) : (
          <>
            <Button to="/" size="md">Back to home</Button>
            <Button to="/branches" size="md" variant="outline">Find a branch</Button>
          </>
        )}
      </div>
    </div>
  )
}
