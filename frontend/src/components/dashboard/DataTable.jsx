import EmptyState from '@/components/ui/EmptyState'
import { cx } from '@/utils/cx'

/**
 * columns: [{ key, header, render?: (row) => node, className? }]
 * The first column is the row header (for screen readers).
 */
export default function DataTable({ caption, columns, rows, rowKey = 'id', empty = 'Nothing to show yet.' }) {
  if (!rows.length) return <EmptyState title="No records" text={empty} />
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[640px] text-left text-[15px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-soft text-sm">
          <tr>{columns.map((c) => <th key={c.key} scope="col" className={cx('px-4 py-3 font-bold whitespace-nowrap', c.className)}>{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[rowKey]} className="border-t border-line">
              {columns.map((c, i) => {
                const content = c.render ? c.render(r) : r[c.key]
                return i === 0
                  ? <th key={c.key} scope="row" className={cx('px-4 py-3 font-semibold', c.className)}>{content}</th>
                  : <td key={c.key} className={cx('px-4 py-3', c.className)}>{content}</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
