import Icon from '@/components/ui/Icon'
import { cx } from '@/utils/cx'

export default function SearchField({ value, onChange, label = 'Search', placeholder = 'Search...', className }) {
  return (
    <div className={cx('relative', className)}>
      <label className="sr-only" htmlFor="search-field">{label}</label>
      <Icon name="search" size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
      <input
        id="search-field"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-12 w-full rounded-xl border border-line bg-surface pl-12 pr-4 text-base text-ink placeholder:text-muted/70"
      />
    </div>
  )
}
