import { Link } from 'react-router-dom'
import Icon from '@/components/ui/Icon'

export default function DocumentList({ title, items, allTo, allLabel = 'All downloads' }) {
  return (
    <aside className="flex flex-col gap-1.5 self-start rounded-[22px] border border-line bg-surface p-7">
      <h3 className="mb-2 font-head text-[22px] font-bold">{title}</h3>
      <ul>
        {items.map((d, i) => (
          <li key={d.title} className={i < items.length - 1 ? 'border-b border-line' : ''}>
            <a href={d.href} className="flex min-h-[52px] items-center gap-3 text-[15px]">
              <Icon name="file" size={20} className="shrink-0 text-link" />
              {d.title}
            </a>
          </li>
        ))}
      </ul>
      {allTo && (
        <Link to={allTo} className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold text-link">
          {allLabel}
          <Icon name="arrowRight" size={18} strokeWidth={2} />
        </Link>
      )}
    </aside>
  )
}
