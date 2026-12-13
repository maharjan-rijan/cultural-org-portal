import { Label, Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react'
import Icon from '@/components/ui/Icon'
import { cx } from '@/utils/cx'
import { inputCls } from '@/components/form/styles'

const EMPTY = [{ value: '', label: '-' }]

/** Accessible dropdown (Headless UI Listbox). options: [{ value, label }]. disabled greys it out; error / hint show under it. */
export default function SelectField({ label, value, onChange, options, className, disabled = false, error, hint }) {
  const list = options?.length ? options : EMPTY
  const selected = list.find((o) => o.value === value) ?? list[0]
  return (
    <Listbox value={selected.value} onChange={onChange} disabled={disabled}>
      <div className={cx('flex flex-col gap-1.5', className)}>
        {label && <Label className="text-sm font-semibold">{label}</Label>}
        <div className="relative">
          <ListboxButton data-invalid={error ? "" : undefined} className={cx(inputCls, 'flex items-center justify-between gap-2 text-left', disabled && 'cursor-not-allowed bg-soft text-muted')}>
            <span className="truncate">{selected.label}</span>
            <Icon name="chevronDown" size={18} className="shrink-0 text-muted" />
          </ListboxButton>
          <ListboxOptions className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-line bg-surface p-1 shadow-lg focus:outline-none">
            {list.map((o) => (
              <ListboxOption key={o.value} value={o.value}
                className="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-3 data-focus:bg-soft">
                {({ selected: isSel }) => (<>{o.label}{isSel && <Icon name="check" size={18} className="text-link" />}</>)}
              </ListboxOption>
            ))}
          </ListboxOptions>
        </div>
        {error ? <p role="alert" className="text-[13px] font-semibold text-link">{error}</p> : hint && <p className="text-[13px] text-muted">{hint}</p>}
      </div>
    </Listbox>
  )
}
