import Button from '@/components/ui/Button'

/** meta comes from Laravel's paginator: { current_page, last_page, total }. */
export default function Pagination({ meta, onPage }) {
  if (!meta || meta.last_page <= 1) return null
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-3">
      <p className="text-sm text-muted">Page {meta.current_page} of {meta.last_page} · {meta.total} records</p>
      <div className="flex gap-2">
        <Button size="md" variant="outline" disabled={meta.current_page <= 1} onClick={() => onPage(meta.current_page - 1)}>Previous</Button>
        <Button size="md" variant="outline" disabled={meta.current_page >= meta.last_page} onClick={() => onPage(meta.current_page + 1)}>Next</Button>
      </div>
    </nav>
  )
}
