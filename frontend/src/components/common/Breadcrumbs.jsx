import { Link } from 'react-router-dom'

/** items: [{ label, to? }]. The last item is the current page. */
export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={item.label} className="flex items-center gap-2">
              {item.to && !last ? (
                <Link to={item.to} className="inline-flex min-h-8 items-center font-semibold text-link">{item.label}</Link>
              ) : (
                <span aria-current={last ? 'page' : undefined} className="font-semibold text-ink">{item.label}</span>
              )}
              {!last && <span aria-hidden="true">/</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
