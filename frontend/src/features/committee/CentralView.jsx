import PersonCard from '@/components/common/PersonCard'
import { central } from '@/features/committee/committeeData'

export default function CentralView() {
  return (
    <div className="flex flex-col gap-12">
      <p className="text-muted">Current term: <strong className="text-ink">{central.term}</strong></p>
      {central.groups.map((g) => (
        <section key={g.title} aria-labelledby={`g-${g.title}`} className="flex flex-col gap-6">
          <div className="flex flex-wrap items-baseline gap-x-3 border-b border-line pb-3">
            <h2 id={`g-${g.title}`} className="font-head text-2xl font-bold">{g.title}</h2>
            <span className="font-deva text-muted">{g.native}</span>
          </div>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {g.members.map((m, i) => <PersonCard key={`${m.position}-${i}`} person={m} />)}
          </div>
        </section>
      ))}
    </div>
  )
}
