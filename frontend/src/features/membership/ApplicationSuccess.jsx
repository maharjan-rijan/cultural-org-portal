import Button from '@/components/ui/Button'

export default function ApplicationSuccess({ reference, email }) {
  return (
    <div role="status" className="flex flex-col gap-4 rounded-2xl border border-line bg-soft p-7">
      <h2 className="font-head text-2xl font-bold">Application received</h2>
      <p className="leading-relaxed text-muted">
        Thank you! We sent a confirmation to <strong className="text-ink">{email}</strong>. Your branch will review your
        application and contact you about the next step.
      </p>
      {reference && <p>Reference number: <strong className="font-head text-lg">{reference}</strong></p>}
      <div className="flex flex-wrap gap-3">
        <Button to="/" size="md">Back to home</Button>
        <Button to="/branches" size="md" variant="outline">Find a branch</Button>
      </div>
    </div>
  )
}
