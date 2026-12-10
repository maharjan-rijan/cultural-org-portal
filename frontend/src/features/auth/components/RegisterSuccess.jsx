import Button from '../../../components/ui/Button'

export default function RegisterSuccess({ email }) {
  return (
    <div role="status" className="flex flex-col gap-4 rounded-2xl border border-line bg-soft p-6">
      <h2 className="font-head text-2xl font-bold">Check your inbox</h2>
      <p className="leading-relaxed text-muted">
        We sent a verification link to <strong className="text-ink">{email}</strong>. Open it to activate your
        account, then sign in.
      </p>
      <Button to="/login" className="self-start">Go to sign in</Button>
    </div>
  )
}
