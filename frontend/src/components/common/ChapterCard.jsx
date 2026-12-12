import Icon from '@/components/ui/Icon'

/** One branch: contact details, member count and its chairperson and secretary (from the database). */
export default function ChapterCard({ branch }) {
  const rows = [
    { icon: 'pin', text: [branch.address, branch.district, branch.province].filter(Boolean).join(', ') },
    branch.phone && { icon: 'phone', text: branch.phone, href: `tel:${branch.phone}` },
    branch.email && { icon: 'mail', text: branch.email, href: `mailto:${branch.email}` },
  ].filter(Boolean)
  const people = branch.committee

  return (
    <article className="flex h-full flex-col gap-4 rounded-[18px] border border-line bg-surface p-6">
      <div>
        <h3 className="font-head text-xl font-bold leading-snug">{branch.name}</h3>
        <p className="text-sm text-muted">
          {branch.contact ? `Contact: ${branch.contact} · ` : ''}{branch.members_count} member{branch.members_count === 1 ? '' : 's'}
        </p>
      </div>

      <ul className="flex flex-col gap-1 text-[15px]">
        {rows.map((r) => (
          <li key={r.icon} className="flex items-start gap-3">
            <Icon name={r.icon} size={18} className="mt-1 shrink-0 text-link" />
            {r.href ? <a href={r.href} className="inline-flex min-h-8 items-center break-all">{r.text}</a> : <span className="py-1">{r.text}</span>}
          </li>
        ))}
      </ul>

      {people.length > 0 && (
        <div className="mt-auto border-t border-line pt-4">
          <h4 className="mb-2 text-sm font-bold text-muted">Chairperson and secretary</h4>
          <ul className="flex flex-col gap-2">
            {people.map((p) => (
              <li key={`${p.id}-${p.position}`} className="flex items-center gap-3">
                {p.photo ? (
                  <img src={p.photo} alt="" loading="lazy" className="h-9 w-9 shrink-0 rounded-full object-cover" />
                ) : (
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-soft text-sm font-bold text-muted">{p.name.charAt(0)}</span>
                )}
                <span className="min-w-0 leading-tight">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="block text-sm text-muted">{p.position}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}
