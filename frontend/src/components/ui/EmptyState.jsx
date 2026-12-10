export default function EmptyState({ title = 'Nothing found', text, children }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
      <h3 className="font-head text-xl font-bold">{title}</h3>
      {text && <p className="max-w-[420px] text-muted">{text}</p>}
      {children}
    </div>
  )
}
