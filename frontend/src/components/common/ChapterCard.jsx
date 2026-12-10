import Icon from '@/components/ui/Icon'

export default function ChapterCard({ branch }) {
  const rows = [
    { icon: 'pin', text: `${branch.district}, ${branch.province}` },
    { icon: 'phone', text: branch.phone, href: `tel:${branch.phone}` },
    { icon: 'mail', text: branch.email, href: `mailto:${branch.email}` },
  ]
  return (
    <article className="flex h-full flex-col gap-3 rounded-[18px] border border-line bg-surface p-6">
      <div>
        <h3 className="font-head text-xl font-bold leading-snug">{branch.name}</h3>
        <p className="text-sm text-muted">Contact: {branch.contact}</p>
      </div>
      <ul className="flex flex-col gap-1 text-[15px]">
        {rows.map((r) => (
          <li key={r.icon} className="flex items-start gap-3">
            <Icon name={r.icon} size={18} className="mt-1 shrink-0 text-link" />
            {r.href ? <a href={r.href} className="inline-flex min-h-8 items-center break-all">{r.text}</a> : <span className="py-1">{r.text}</span>}
          </li>
        ))}
      </ul>
    </article>
  )
}
