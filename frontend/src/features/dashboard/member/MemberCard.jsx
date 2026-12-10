import Logo from '@/components/layout/Logo'
import { siteConfig } from '@/config/site'

/** Digital member card. Replace the QR placeholder with a real QR image / component. */
export default function MemberCard({ name, membership }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-band p-6 text-on-band shadow-xl">
      <div className="flex items-center gap-3">
        <Logo size={40} light />
        <div className="leading-tight"><p className="font-head text-lg font-bold">{siteConfig.name}</p><p className="text-xs uppercase tracking-widest text-band-accent">Member card</p></div>
      </div>
      <div className="mt-6 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate font-head text-2xl font-bold">{name}</p>
          <p className="text-band-accent">{membership.type}</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
            <dt className="text-band-accent">Member no.</dt><dd className="font-semibold">{membership.memberNo}</dd>
            <dt className="text-band-accent">Branch</dt><dd className="font-semibold">{membership.branch}</dd>
            <dt className="text-band-accent">Valid until</dt><dd className="font-semibold">{membership.validUntil}</dd>
          </dl>
        </div>
        <div role="img" aria-label="QR code placeholder" className="grid h-24 w-24 shrink-0 place-items-center rounded-xl bg-white text-xs font-bold text-[#003893]">QR</div>
      </div>
    </div>
  )
}
