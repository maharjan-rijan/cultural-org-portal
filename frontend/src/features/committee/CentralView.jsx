import { useQuery } from '@tanstack/react-query'
import PersonCard from '@/components/common/PersonCard'
import EmptyState from '@/components/ui/EmptyState'
import { committeeApi } from '@/api/committee'

/** Central committee, read from the database (office bearers and executive members). */
export default function CentralView() {
  const { data, isPending, isError, refetch } = useQuery({ queryKey: ['committee', 'central'], queryFn: committeeApi.central })

  if (isPending) return <p role="status" className="text-muted">Loading the committee...</p>
  if (isError) {
    return (
      <EmptyState title="Could not load the committee" text="Please check your connection and try again.">
        <button type="button" onClick={() => refetch()} className="mt-2 inline-flex min-h-11 items-center rounded-full border border-line px-5 font-semibold hover:text-link">Try again</button>
      </EmptyState>
    )
  }
  if (!data.groups.length) return <EmptyState title="No committee published yet" text="The central committee will appear here once it is appointed." />

  return (
    <div className="flex flex-col gap-12">
      {data.groups.map((g) => (
        <section key={g.key} aria-labelledby={`g-${g.key}`} className="flex flex-col gap-6">
          <div className="flex flex-wrap items-baseline gap-x-3 border-b border-line pb-3">
            <h2 id={`g-${g.key}`} className="font-head text-2xl font-bold">{g.title}</h2>
            <span className="font-deva text-muted">{g.native}</span>
          </div>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {g.members.map((m) => <PersonCard key={m.id} person={m} />)}
          </div>
        </section>
      ))}
    </div>
  )
}
