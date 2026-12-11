import { cx } from '@/utils/cx'

export default function FilterChips({ label, value, onChange, options }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((f) => (
        <button key={f} type="button" aria-pressed={value === f} onClick={() => onChange(f)}
          className={cx('min-h-11 rounded-full border px-4 text-sm font-semibold capitalize', value === f ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface')}>{f}</button>
      ))}
    </div>
  )
}
