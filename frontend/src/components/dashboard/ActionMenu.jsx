import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import DashIcon from '@/components/dashboard/DashIcon'

/**
 * One "Actions" dropdown per table row.
 * items: [{ label, onClick, show?: boolean }]  (items with show === false are left out)
 * Opens in a portal (anchor), so the table's horizontal scroll never clips it.
 */
export default function ActionMenu({ items, label = 'Actions', name }) {
  const list = items.filter((i) => i.show !== false)
  if (!list.length) return <span className="text-muted">-</span>

  return (
    <Menu>
      <MenuButton aria-label={name ? `${label} for ${name}` : label}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line px-4 text-sm font-semibold hover:bg-soft data-open:bg-soft">
        {label}<DashIcon name="chevronDown" size={16} />
      </MenuButton>
      <MenuItems anchor="bottom end" className="z-50 min-w-44 rounded-xl border border-line bg-surface py-1 shadow-xl [--anchor-gap:4px] focus:outline-none">
        {list.map((i) => (
          <MenuItem key={i.label}>
            <button type="button" onClick={i.onClick} className="flex min-h-11 w-full items-center px-4 text-left font-semibold data-focus:bg-soft">{i.label}</button>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  )
}
