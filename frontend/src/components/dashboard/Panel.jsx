import { Link } from 'react-router-dom'
import { cx } from '@/utils/cx'

/** Titled card for dashboard widgets. */
export default function Panel({ title, action, className, children }) {
  return (
    <section className={cx('rounded-2xl border border-line bg-surface p-5', className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-head text-lg font-bold">{title}</h2>}
          {action && <Link to={action.to} className="inline-flex min-h-9 items-center text-sm font-bold text-link">{action.label}</Link>}
        </div>
      )}
      {children}
    </section>
  )
}
