import Icon from '@/components/ui/Icon'
import Card from '@/components/ui/Card'

/** One committee (province / district / local unit) with its main office bearers. */
export default function UnitCard({ unit }) {
  return (
    <Card className="flex h-full flex-col gap-4 p-6">
      <div>
        <h3 className="font-head text-xl font-bold leading-snug">{unit.name}</h3>
        <p className="text-sm text-muted">{unit.area}{unit.type ? ` · ${unit.type}` : ''}</p>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div><dt className="text-muted">Chairperson</dt><dd className="font-semibold">{unit.chair}</dd></div>
        <div><dt className="text-muted">Secretary</dt><dd className="font-semibold">{unit.secretary}</dd></div>
      </dl>
      <ul className="mt-auto flex flex-col gap-1 border-t border-line pt-4 text-sm">
        <li><a href={`tel:${unit.phone}`} className="inline-flex min-h-9 items-center gap-2"><Icon name="phone" size={16} className="text-link" />{unit.phone}</a></li>
        <li><a href={`mailto:${unit.email}`} className="inline-flex min-h-9 items-center gap-2 break-all"><Icon name="mail" size={16} className="text-link" />{unit.email}</a></li>
        <li className="inline-flex min-h-9 items-center gap-2 text-muted"><Icon name="calendar" size={16} />Term: {unit.term}</li>
      </ul>
    </Card>
  )
}
