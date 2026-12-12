import { NavLink } from 'react-router-dom'
import { cx } from '@/utils/cx'

/** Pill tabs that are real links (shareable URLs, Back button works). items: [{ to, label }] */
export default function LinkTabs({ items, label }) {
  return (
    <nav aria-label={label} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {items.map((i) => (
        <NavLink key={i.to} to={i.to} end={i.end}
          className={({ isActive }) =>
            cx('inline-flex min-h-11 shrink-0 items-center rounded-full border px-5 font-semibold whitespace-nowrap',
              isActive ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface hover:text-link')}>
          {i.label}
        </NavLink>
      ))}
    </nav>
  )
}
