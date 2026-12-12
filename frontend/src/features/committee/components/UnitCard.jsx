import Icon from '@/components/ui/Icon'
import Card from '@/components/ui/Card'

function Person({ label, person }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {person?.photo ? (
        <img src={person.photo} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-full object-cover" />
      ) : (
        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-soft text-sm font-bold text-muted">{person ? person.name.charAt(0) : '-'}</span>
      )}
      <div className="min-w-0 leading-tight">
        <dt className="text-sm text-muted">{label}</dt>
        <dd className="truncate font-semibold">{person?.name ?? 'Not yet appointed'}</dd>
      </div>
    </div>
  )
}

/** One committee (province / district / local unit): its chairperson and secretary, from the database. */
export default function UnitCard({ unit }) {
  const contacts = [
    unit.phone && { icon: 'phone', text: unit.phone, href: `tel:${unit.phone}` },
    unit.email && { icon: 'mail', text: unit.email, href: `mailto:${unit.email}` },
    unit.term && { icon: 'calendar', text: `Term: ${unit.term}` },
  ].filter(Boolean)

  return (
    <Card className="flex h-full flex-col gap-4 p-6">
      <div>
        <h3 className="font-head text-xl font-bold leading-snug">{unit.name}</h3>
        <p className="text-sm text-muted">{unit.area}{unit.type ? ` · ${unit.type}` : ''}</p>
      </div>
      <dl className="flex flex-col gap-3">
        <Person label="Chairperson" person={unit.chairperson} />
        <Person label="Secretary" person={unit.secretary} />
      </dl>
      {contacts.length > 0 && (
        <ul className="mt-auto flex flex-col gap-1 border-t border-line pt-4 text-sm">
          {contacts.map((c) => (
            <li key={c.icon} className="inline-flex min-h-9 items-center gap-2 break-all">
              <Icon name={c.icon} size={16} className="shrink-0 text-link" />
              {c.href ? <a href={c.href}>{c.text}</a> : <span className="text-muted">{c.text}</span>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
