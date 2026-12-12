import Button from '@/components/ui/Button'

export default function ApplicationSuccess({ reference, email }) {
  return (
    <div role="status" className="flex flex-col gap-4 rounded-2xl border border-line bg-soft p-7">
      <h2 className="font-head text-2xl font-bold">Application received</h2>
      <p className="leading-relaxed text-muted">
        Thank you! Your application was sent to the membership officer of the branch you chose. We sent a confirmation to{' '}
        <strong className="text-ink">{email}</strong>. The officer will schedule an interview and tell you the date and time by email.
      </p>
      {reference && <p>Reference number: <strong className="font-head text-lg">{reference}</strong></p>}
      <div className="flex flex-wrap gap-3">
        <Button to="/" size="md">Back to home</Button>
        <Button to="/branches" size="md" variant="outline">Find a branch</Button>
      </div>
    </div>
  )
}
