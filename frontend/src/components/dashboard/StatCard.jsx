import DashIcon from '@/components/dashboard/DashIcon'

export default function StatCard({ label, value, note, icon }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-5">
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-soft text-link"><DashIcon name={icon} /></span>
      <div className="min-w-0">
        <p className="text-sm text-muted">{label}</p>
        <p className="font-head text-3xl font-bold leading-tight">{value}</p>
        {note && <p className="text-xs text-muted">{note}</p>}
      </div>
    </div>
  )
}
