import { Link } from 'react-router-dom'
import { cx } from '@/utils/cx'

const variants = {
  primary: 'bg-primary text-on-primary',
  outline: 'border-2 border-primary text-link',
  band: 'bg-band-accent text-band',
  // for use on a solid primary background (e.g. JoinBand)
  light: 'bg-on-primary text-primary',
  outlineLight: 'border-2 border-on-primary text-on-primary',
}

const sizes = {
  md: 'min-h-11 px-5 text-[15px]',
  lg: 'min-h-[52px] px-6 text-base',
}

export default function Button({ to, href, variant = 'primary', size = 'lg', icon, className, children, ...rest }) {
  const cls = cx(
    'inline-flex items-center justify-center gap-2.5 rounded-full font-bold transition',
    'hover:-translate-y-px hover:shadow-lg disabled:pointer-events-none disabled:opacity-60',
    variants[variant],
    sizes[size],
    className,
  )
  const content = (<>{children}{icon}</>)

  if (to) return <Link to={to} className={cls} {...rest}>{content}</Link>
  if (href) return <a href={href} className={cls} {...rest}>{content}</a>
  return <button type="button" className={cls} {...rest}>{content}</button>
}
