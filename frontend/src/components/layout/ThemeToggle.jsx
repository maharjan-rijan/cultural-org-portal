import { Switch } from '@headlessui/react'
import { useTheme } from '@/store/ThemeContext'
import Icon from '@/components/ui/Icon'
import { cx } from '@/utils/cx'

export default function ThemeToggle({ className = 'text-on-band' }) {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <Switch
      checked={dark}
      onChange={toggle}
      aria-label="Dark theme"
      className={cx('inline-flex min-h-11 min-w-11 items-center justify-center', className)}
    >
      <Icon name={dark ? 'moon' : 'sun'} size={18} />
    </Switch>
  )
}
