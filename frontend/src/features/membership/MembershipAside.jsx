import Icon from '@/components/ui/Icon'
import { fees, steps } from '@/features/membership/membershipData'

export default function MembershipAside() {
  return (
    <aside className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="mb-4 font-head text-xl font-bold">How it works</h2>
        <ol className="flex flex-col gap-4">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-3">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">{i + 1}</span>
              <div><p className="font-semibold">{s.title}</p><p className="text-sm text-muted">{s.text}</p></div>
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="mb-3 font-head text-xl font-bold">Membership fees</h2>
        <dl className="flex flex-col gap-2">
          {fees.map((f) => (
            <div key={f.label} className="flex items-center justify-between gap-3 border-b border-line pb-2 last:border-0">
              <dt className="text-muted">{f.label}</dt><dd className="font-semibold">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="flex items-start gap-2 text-sm text-muted"><Icon name="check" size={18} className="mt-0.5 shrink-0 text-primary" />Your details are used only for membership and are never shared.</p>
    </aside>
  )
}
