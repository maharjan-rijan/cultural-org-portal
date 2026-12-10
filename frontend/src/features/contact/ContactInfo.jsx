import { siteConfig } from '@/config/site'
import Icon from '@/components/ui/Icon'
import PictureSlot from '@/components/common/PictureSlot'

export default function ContactInfo() {
  const { contact, socials } = siteConfig
  const items = [
    { icon: 'pin', title: 'Visit us', text: contact.address },
    { icon: 'phone', title: 'Call us', text: contact.phone, href: `tel:${contact.phone}` },
    { icon: 'mail', title: 'Email us', text: contact.email, href: `mailto:${contact.email}` },
    { icon: 'clock', title: 'Office hours', text: '[Sun - Fri, 10:00 am - 5:00 pm]' },
  ]
  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {items.map((i) => (
          <li key={i.title} className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-soft text-link"><Icon name={i.icon} size={22} /></span>
            <div className="min-w-0">
              <h3 className="font-head text-lg font-bold">{i.title}</h3>
              {i.href ? <a href={i.href} className="break-words text-muted">{i.text}</a> : <p className="text-muted">{i.text}</p>}
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        {socials.map((s) => (
          <a key={s.label} href={s.href} className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold hover:text-link">{s.label}</a>
        ))}
      </div>

      {/* Replace with a Google Maps / OpenStreetMap embed */}
      <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-line"><PictureSlot label="Office map" /></div>
    </div>
  )
}
